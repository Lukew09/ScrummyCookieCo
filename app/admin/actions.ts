"use server";
import { compare } from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearAdminSession, createAdminSession, requireAdmin } from "@/lib/auth";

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
  const returnStatus = z.enum(["ALL", "PENDING_REVIEW", "CONFIRMED", "FULFILLED", "CANCELLED"]).safeParse(fd.get("returnStatus"));
  if (!id || !status.success || !returnStatus.success) throw new Error("Invalid order update.");
  await prisma.order.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  const query = returnStatus.data === "ALL" ? "updated=1" : `status=${returnStatus.data}&updated=1`;
  redirect(`/admin/orders?${query}`);
}
