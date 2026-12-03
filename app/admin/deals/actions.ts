"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const dealSchema = z.object({
  id: z.string().optional(),
  minQuantity: z.coerce.number().int().min(2, "A deal must include at least 2 cookies.").max(100, "Maximum bundle size is 100 cookies."),
  discountPercent: z.coerce.number().int().min(1, "Discount must be at least 1%.").max(90, "Discount cannot exceed 90%."),
  isActive: z.string().optional(),
});

export async function saveDealTierAction(fd: FormData) {
  await requireAdmin();
  const parsed = dealSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/admin/deals?error=details");
  const { id, minQuantity, discountPercent, isActive } = parsed.data;
  try {
    if (id) await prisma.dealTier.update({ where: { id }, data: { minQuantity, discountPercent, isActive: isActive === "on" } });
    else await prisma.dealTier.create({ data: { minQuantity, discountPercent, isActive: isActive === "on" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") redirect("/admin/deals?error=duplicate");
    console.error("Unable to save cookie deal.", error);
    redirect("/admin/deals?error=save");
  }
  revalidatePath("/admin/deals");
  revalidatePath("/basket");
  revalidatePath("/checkout");
  redirect("/admin/deals?saved=1");
}

export async function deleteDealTierAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!id || id.length > 100) redirect("/admin/deals?error=details");
  await prisma.dealTier.delete({ where: { id } });
  revalidatePath("/admin/deals");
  revalidatePath("/basket");
  revalidatePath("/checkout");
  redirect("/admin/deals?saved=1");
}
