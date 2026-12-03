"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const dealSchema = z.object({
  id: z.string().optional(),
  minQuantity: z.coerce.number().int().min(2, "A deal must include at least 2 cookies.").max(100, "Maximum bundle size is 100 cookies."),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "ROUND_DOWN"]),
  discountPercent: z.coerce.number().optional(),
  discountAmountPounds: z.coerce.number().optional(),
  roundingIncrementPounds: z.coerce.number().optional(),
  isActive: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.discountType === "PERCENTAGE" && (!Number.isInteger(value.discountPercent) || (value.discountPercent ?? 0) < 1 || (value.discountPercent ?? 0) > 90)) {
    ctx.addIssue({ code: "custom", path: ["discountPercent"], message: "Choose a percentage between 1 and 90." });
  }
  if (value.discountType === "FIXED_AMOUNT" && (!Number.isFinite(value.discountAmountPounds) || (value.discountAmountPounds ?? 0) <= 0 || (value.discountAmountPounds ?? 0) > 1000)) {
    ctx.addIssue({ code: "custom", path: ["discountAmountPounds"], message: "Choose a fixed discount greater than £0 and no more than £1,000." });
  }
  if (value.discountType === "ROUND_DOWN" && (!Number.isFinite(value.roundingIncrementPounds) || (value.roundingIncrementPounds ?? 0) <= 0 || (value.roundingIncrementPounds ?? 0) > 10000)) {
    ctx.addIssue({ code: "custom", path: ["roundingIncrementPounds"], message: "Choose a rounding increment greater than £0 and no more than £10,000." });
  }
});

export async function saveDealTierAction(fd: FormData) {
  await requireAdmin();
  const parsed = dealSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/admin/deals?error=details");
  const { id, minQuantity, discountType, discountPercent, discountAmountPounds, roundingIncrementPounds, isActive } = parsed.data;
  const data = {
    minQuantity,
    discountType,
    discountPercent: discountType === "PERCENTAGE" ? discountPercent ?? 0 : 0,
    discountAmountPence: discountType === "FIXED_AMOUNT" ? Math.round((discountAmountPounds ?? 0) * 100) : 0,
    roundingIncrementPence: discountType === "ROUND_DOWN" ? Math.round((roundingIncrementPounds ?? 0) * 100) : 100,
    isActive: isActive === "on",
  };
  try {
    if (id) await prisma.dealTier.update({ where: { id }, data });
    else await prisma.dealTier.create({ data });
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
