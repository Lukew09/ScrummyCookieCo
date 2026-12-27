export type DealDiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "ROUND_DOWN";

export type DealTier = {
  minQuantity: number;
  discountType?: DealDiscountType;
  discountPercent?: number;
  discountAmountPence?: number;
  roundingIncrementPence?: number;
};

export type DealLine = {
  slug: string;
  quantity: number;
  unitPricePence: number;
  excludeFromDeals?: boolean;
};

export type DealBundle = {
  minQuantity: number;
  discountType: DealDiscountType;
  discountValue: number;
  bundleCount: number;
  discountedQuantity: number;
  discountPence: number;
};

export type DealCalculation = {
  subtotalPence: number;
  discountPence: number;
  totalPence: number;
  eligibleQuantity: number;
  bundles: DealBundle[];
};

function discountForBundle(subtotal: number, tier: DealTier): number {
  const type = tier.discountType ?? "PERCENTAGE";
  if (type === "FIXED_AMOUNT") return Math.min(subtotal, Math.max(0, tier.discountAmountPence ?? 0));
  if (type === "ROUND_DOWN") {
    const increment = tier.roundingIncrementPence ?? 100;
    if (!Number.isInteger(increment) || increment <= 0) return 0;
    return subtotal - Math.floor(subtotal / increment) * increment;
  }
  return Math.round((subtotal * (tier.discountPercent ?? 0)) / 100);
}

/** Applies the largest active quantity tier first; fixed and round-down discounts apply per bundle. */
export function calculateCookieDeals(lines: DealLine[], configuredTiers: DealTier[]): DealCalculation {
  const subtotalPence = lines.reduce((sum, line) => sum + line.unitPricePence * line.quantity, 0);
  const eligibleUnits = lines
    .filter((line) => !line.excludeFromDeals)
    .flatMap((line) => Array.from({ length: line.quantity }, () => line.unitPricePence))
    .sort((a, b) => b - a);

  const tiers = configuredTiers.filter((tier) => {
    if (!Number.isInteger(tier.minQuantity) || tier.minQuantity <= 0) return false;
    const type = tier.discountType ?? "PERCENTAGE";
    if (type === "FIXED_AMOUNT") return Number.isInteger(tier.discountAmountPence) && (tier.discountAmountPence ?? 0) > 0;
    if (type === "ROUND_DOWN") return Number.isInteger(tier.roundingIncrementPence) && (tier.roundingIncrementPence ?? 0) > 0;
    return Number.isInteger(tier.discountPercent) && (tier.discountPercent ?? 0) > 0 && (tier.discountPercent ?? 0) <= 100;
  }).sort((a, b) => b.minQuantity - a.minQuantity);

  const remaining = [...eligibleUnits];
  let discountPence = 0;
  const bundles: DealBundle[] = [];
  for (const tier of tiers) {
    if (tier.minQuantity > remaining.length) continue;
    const bundleCount = Math.floor(remaining.length / tier.minQuantity);
    if (bundleCount < 1) continue;
    let tierDiscount = 0;
    for (let index = 0; index < bundleCount; index += 1) {
      const units = remaining.splice(0, tier.minQuantity);
      tierDiscount += discountForBundle(units.reduce((sum, price) => sum + price, 0), tier);
    }
    discountPence += tierDiscount;
    bundles.push({
      minQuantity: tier.minQuantity,
      discountType: tier.discountType ?? "PERCENTAGE",
      discountValue: tier.discountType === "FIXED_AMOUNT" ? (tier.discountAmountPence ?? 0)
        : tier.discountType === "ROUND_DOWN" ? (tier.roundingIncrementPence ?? 100)
        : (tier.discountPercent ?? 0),
      bundleCount,
      discountedQuantity: bundleCount * tier.minQuantity,
      discountPence: tierDiscount,
    });
  }
  return {
    subtotalPence,
    discountPence: Math.min(discountPence, subtotalPence),
    totalPence: Math.max(0, subtotalPence - discountPence),
    eligibleQuantity: eligibleUnits.length,
    bundles,
  };
}
