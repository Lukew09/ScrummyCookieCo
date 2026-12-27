import { prisma } from "@/lib/prisma";

export async function getActiveDealTiers() {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await prisma.dealTier.findMany({
      where: { isActive: true },
      orderBy: { minQuantity: "desc" },
      select: { minQuantity: true, discountType: true, discountPercent: true, discountAmountPence: true, roundingIncrementPence: true },
    });
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
    console.warn("Deal tiers unavailable; showing basket without discounts.", error);
    return [];
  }
}
