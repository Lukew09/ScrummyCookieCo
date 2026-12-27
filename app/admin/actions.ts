"use server";
import { compare } from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseUkLocalDateTime, ukTodayStart } from "@/lib/collection";
import { clearAdminSession, createAdminSession, requireAdmin } from "@/lib/auth";
import { canFulfilOrder, canRecordCollectionPayment } from "@/lib/order-policy";
import { dispatchOrderEmails } from "@/lib/email";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a product name with at least 2 characters.").max(100, "Product names must be 100 characters or fewer."),
  slug: z.string().trim().min(2, "Enter a URL slug.").max(120, "Slugs must be 120 characters or fewer.").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens only (e.g. triple-chocolate-cookie)."),
  shortDescription: z.string().trim().min(5, "Enter at least 5 characters.").max(180, "Keep the short description to 180 characters or fewer."),
  description: z.string().trim().min(10, "Enter a description with at least 10 characters.").max(3000, "Keep the description to 3,000 characters or fewer."),
  category: z.enum(["Signature", "Indulgent", "Seasonal"], { message: "Choose a valid category." }),
  imageClass: z.string().trim().min(1, "Enter an image class.").max(80, "Image classes must be 80 characters or fewer."),
  imageAlt: z.string().trim().min(5, "Enter at least 5 characters describing the image.").max(180, "Keep image alt text to 180 characters or fewer."),
  featured: z.string().optional(),
  pricePence: z.string().optional().refine((value) => !value?.trim() || /^\d+$/.test(value.trim()), "Enter the price as whole pence, for example 250.").refine((value) => !value?.trim() || Number(value) <= 1_000_000, "The maximum price is £10,000."),
  ingredients: z.string().max(3000, "Ingredients must be 3,000 characters or fewer.").optional(),
  allergenInfo: z.string().max(2000, "Allergen information must be 2,000 characters or fewer.").optional(),
});

export type ProductFormState = {
  fieldErrors?: Record<string, string[] | undefined>;
  formError?: string;
};

export async function loginAction(fd: FormData) {
  const p = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!p.success) redirect("/admin/login?error=details");
  const a = await prisma.adminUser.findUnique({ where: { email: p.data.email.toLowerCase() } });
  if (!a || !a.isActive || !(await compare(p.data.password, a.passwordHash))) redirect("/admin/login?error=credentials");
  await createAdminSession(a.id, a.email, a.role);
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function saveProductAction(_previousState: ProductFormState, fd: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const d = parsed.data;
  const price = d.pricePence?.trim() ? Number(d.pricePence) : null;
  const values = {
    name: d.name,
    slug: d.slug,
    shortDescription: d.shortDescription,
    description: d.description,
    category: d.category,
    imageClass: d.imageClass,
    imageAlt: d.imageAlt,
    featured: d.featured === "on",
    pricePence: price,
    ingredients: d.ingredients?.trim() || null,
    allergenInfo: d.allergenInfo?.trim() || null,
  };

  try {
    if (d.id) {
      await prisma.product.update({ where: { id: d.id }, data: values });
    } else {
      await prisma.product.create({ data: values });
    }
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { fieldErrors: { slug: ["This URL slug is already in use. Choose a different slug."] } };
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return { formError: "This product could not be found. Refresh the page and try again." };
    }
    console.error("Unable to save product", error);
    return { formError: "We couldn't save this product. Please try again. If the problem continues, check the server terminal." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=1");
}

export async function setProductVisibilityAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const action = String(fd.get("action") || "");
  if (!id || !["publish", "unpublish", "archive", "restore"].includes(action)) throw new Error("Invalid product action.");
  await prisma.product.update({
    where: { id },
    data: action === "publish" ? { isPublished: true, isArchived: false } : action === "unpublish" ? { isPublished: false } : action === "archive" ? { isPublished: false, isArchived: true } : { isArchived: false },
  });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
}

export async function updateOrderStatusAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const status = z.enum(["PENDING_REVIEW", "CONFIRMED", "FULFILLED", "CANCELLED"]).safeParse(fd.get("status"));
  const returnStatus = z.enum(["ALL", "PENDING_REVIEW", "CONFIRMED", "FULFILLED", "CANCELLED", "EXPIRED"]).safeParse(fd.get("returnStatus"));
  if (!id || !status.success || !returnStatus.success) throw new Error("Invalid order update.");

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id },
        select: { status: true, paymentStatus: true, collectionSlotId: true },
      });
      if (!current) throw new Error("ORDER_NOT_FOUND");
      if (current.status === "EXPIRED") throw new Error("ORDER_EXPIRED");
      if (status.data === "FULFILLED" && !canFulfilOrder(current)) throw new Error("PAYMENT_REQUIRED");
      if (status.data === "CANCELLED" && current.paymentStatus === "PAID") throw new Error("REFUND_REQUIRED");
      if (current.status === status.data) return;

      if (current.status === "CANCELLED" && status.data !== "CANCELLED" && current.collectionSlotId) {
        const reserved = await tx.collectionSlot.updateMany({
          where: {
            id: current.collectionSlotId,
            isActive: true,
            date: { gte: ukTodayStart() },
            OR: [{ cutoffAt: null }, { cutoffAt: { gt: new Date() } }],
            bookedCount: { lt: prisma.collectionSlot.fields.capacity },
          },
          data: { bookedCount: { increment: 1 } },
        });
        if (reserved.count !== 1) throw new Error("COLLECTION_CAPACITY_FULL");
      }

      const changed = await tx.order.updateMany({
        where: { id, status: current.status },
        data: { status: status.data },
      });
      if (changed.count !== 1) throw new Error("ORDER_CHANGED");

      if (current.status !== "CANCELLED" && status.data === "CANCELLED" && current.collectionSlotId) {
        const released = await tx.collectionSlot.updateMany({
          where: { id: current.collectionSlotId, bookedCount: { gt: 0 } },
          data: { bookedCount: { decrement: 1 } },
        });
        if (released.count !== 1) throw new Error("COLLECTION_CAPACITY_RELEASE_FAILED");
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "COLLECTION_CAPACITY_FULL") {
      redirect(`/admin/orders?error=capacity${returnStatus.data === "ALL" ? "" : `&status=${returnStatus.data}`}`);
    }
    if (error instanceof Error && error.message === "ORDER_NOT_FOUND") {
      redirect("/admin/orders?error=missing");
    }
    if (error instanceof Error && error.message === "ORDER_EXPIRED") {
      redirect("/admin/orders?error=expired");
    }
    if (error instanceof Error && error.message === "PAYMENT_REQUIRED") {
      redirect("/admin/orders?error=payment");
    }
    if (error instanceof Error && error.message === "REFUND_REQUIRED") {
      redirect("/admin/orders?error=refund");
    }
    if (error instanceof Error && error.message === "ORDER_CHANGED") {
      redirect("/admin/orders?error=conflict");
    }
    console.error("Unable to update order status.", error);
    redirect("/admin/orders?error=save");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/collection");
  const query = returnStatus.data === "ALL" ? "updated=1" : `status=${returnStatus.data}&updated=1`;
  redirect(`/admin/orders?${query}`);
}



export async function retryOrderEmailsAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!id) throw new Error("Invalid order email retry.");
  await dispatchOrderEmails(id);
  revalidatePath("/admin/orders");
  redirect("/admin/orders?emails=checked");
}

export async function markOrderPaidAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const returnStatus = z.enum(["ALL", "PENDING_REVIEW", "CONFIRMED", "FULFILLED", "CANCELLED", "EXPIRED"]).safeParse(fd.get("returnStatus"));
  if (!id || !returnStatus.success) throw new Error("Invalid payment update.");

  const current = await prisma.order.findUnique({ where: { id }, select: { status: true, paymentStatus: true } });
  if (!current || !canRecordCollectionPayment(current)) {
    redirect(`/admin/orders?error=payment-conflict${returnStatus.data === "ALL" ? "" : `&status=${returnStatus.data}`}`);
  }
  const changed = await prisma.order.updateMany({
    where: { id, paymentStatus: "UNPAID", status: current.status },
    data: { paymentStatus: "PAID" },
  });
  if (changed.count !== 1) {
    redirect(`/admin/orders?error=payment-conflict${returnStatus.data === "ALL" ? "" : `&status=${returnStatus.data}`}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  const query = returnStatus.data === "ALL" ? "paid=1" : `status=${returnStatus.data}&paid=1`;
  redirect(`/admin/orders?${query}`);
}

const collectionSlotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  startTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Enter a valid start time."),
  endTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Enter a valid end time."),
  capacity: z.coerce.number().int().min(1).max(500),
  cutoffAt: z.string().optional(),
}).refine((value) => value.endTime > value.startTime, {
  message: "The end time must be later than the start time.",
  path: ["endTime"],
});

export async function createCollectionSlotAction(fd: FormData) {
  await requireAdmin();
  const parsed = collectionSlotSchema.safeParse({
    date: fd.get("date"),
    startTime: fd.get("startTime"),
    endTime: fd.get("endTime"),
    capacity: fd.get("capacity"),
    cutoffAt: fd.get("cutoffAt"),
  });
  if (!parsed.success) {
    redirect("/admin/collection?error=details");
  }

  const value = parsed.data;
  const date = new Date(`${value.date}T00:00:00.000Z`);
  const validDate = !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value.date;
  const cutoffAt = value.cutoffAt ? parseUkLocalDateTime(value.cutoffAt) : null;
  const slotStart = parseUkLocalDateTime(`${value.date}T${value.startTime}`);
  if (!validDate || !slotStart || (value.cutoffAt && (!cutoffAt || cutoffAt >= slotStart))) {
    redirect("/admin/collection?error=details");
  }

  try {
    await prisma.collectionSlot.create({
      data: {
        date,
        startTime: value.startTime,
        endTime: value.endTime,
        capacity: value.capacity,
        cutoffAt,
      },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      redirect("/admin/collection?error=duplicate");
    }
    console.error("Unable to create collection slot.", error);
    redirect("/admin/collection?error=save");
  }

  revalidatePath("/admin/collection");
  revalidatePath("/checkout");
  revalidatePath("/api/orders");
  redirect("/admin/collection?saved=1");
}

export async function updateCollectionSlotAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const capacity = Number(fd.get("capacity"));
  const isActive = fd.get("isActive") === "on";
  if (!id || !Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    redirect("/admin/collection?error=details");
  }

  const slot = await prisma.collectionSlot.findUnique({ where: { id }, select: { bookedCount: true } });
  if (!slot) redirect("/admin/collection?error=missing");
  if (capacity < slot.bookedCount) redirect("/admin/collection?error=capacity");

  const changed = await prisma.collectionSlot.updateMany({
    where: { id, bookedCount: slot.bookedCount },
    data: { capacity, isActive },
  });
  if (changed.count !== 1) redirect("/admin/collection?error=conflict");
  revalidatePath("/admin/collection");
  revalidatePath("/checkout");
  revalidatePath("/api/orders");
  redirect("/admin/collection?saved=1");
}
