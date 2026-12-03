"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  shortDescription: z.string().trim().min(5).max(180),
  description: z.string().trim().min(10).max(3000),
  category: z.enum(["Signature", "Indulgent", "Seasonal"]),
  imageClass: z.string().trim().min(1).max(80),
  imageAlt: z.string().trim().min(5).max(180),
  featured: z.string().optional(),
  excludeFromDeals: z.string().optional(),
  pricePence: z.string().optional().refine((value) => !value?.trim() || /^\d+$/.test(value.trim()), "Enter the price as whole pence.").refine((value) => !value?.trim() || Number(value) <= 1_000_000, "The maximum price is £10,000."),
  ingredients: z.string().max(3000).optional(),
  allergenInfo: z.string().max(2000).optional(),\n  imageDataUrl: z.string().optional().refine((value) => !value || /^data:image\\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value), "Choose a valid JPEG, PNG or WebP image.").refine((value) => !value || value.length <= 5_600_000, "Images must be 4 MB or smaller."),
});

export type ProductFormState = { fieldErrors?: Record<string, string[] | undefined>; formError?: string };

export async function saveProductAction(_previousState: ProductFormState, fd: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const d = parsed.data;
  const values = {
    name: d.name, slug: d.slug, shortDescription: d.shortDescription, description: d.description,
    category: d.category, imageClass: d.imageClass, imageAlt: d.imageAlt,
    featured: d.featured === "on", excludeFromDeals: d.excludeFromDeals === "on",
    pricePence: d.pricePence?.trim() ? Number(d.pricePence) : null,
    ingredients: d.ingredients?.trim() || null, allergenInfo: d.allergenInfo?.trim() || null, imageDataUrl: d.imageDataUrl || null,
  };
  try {
    if (d.id) await prisma.product.update({ where: { id: d.id }, data: values });
    else await prisma.product.create({ data: values });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { fieldErrors: { slug: ["This URL slug is already in use. Choose a different slug."] } };
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return { formError: "This product could not be found. Refresh the page and try again." };
    }
    console.error("Unable to save product", error);
    return { formError: "We couldn't save this product. Please try again." };
  }
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/basket");
  revalidatePath("/checkout");
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=1");
}
