export type DealTier = {
  minQuantity: number;
  discountPercent: number;
};

export type DealLine = {
  slug: string;
  quantity: number;
  unitPricePence: number;
  excludeFromDeals?: boolean;
};

export type DealBundle = {
  minQuantity: number;
  discountPercent: number;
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

/**
 * Applies the largest active quantity tier first. For each bundle, the discount
 * is calculated against the most expensive remaining eligible cookies first,
 * ensuring the customer receives the greatest saving. Excluded products never
 * contribute to a deal threshold or receive a deal discount.
 */
export function calculateCookieDeals(
  lines: DealLine[],
  configuredTiers: DealTier[],
): DealCalculation {
  const subtotalPence = lines.reduce(
    (sum, line) => sum + line.unitPricePence * line.quantity,
    0,
  );
  const eligibleUnits = lines
    .filter((line) => !line.excludeFromDeals)
    .flatMap((line) => Array.from({ length: line.quantity }, () => line.unitPricePence))
    .sort((a, b) => b - a);

  const tiers = configuredTiers
    .filter((tier) =>
      Number.isInteger(tier.minQuantity) &&
      tier.minQuantity > 0 &&
      Number.isInteger(tier.discountPercent) &&
      tier.discountPercent > 0 &&
      tier.discountPercent <= 100,
    )
    .sort((a, b) => b.minQuantity - a.minQuantity);

  let remaining = [...eligibleUnits];
  let discountPence = 0;
  const bundles: DealBundle[] = [];

  for (const tier of tiers) {
    if (tier.minQuantity > remaining.length) continue;
    const bundleCount = Math.floor(remaining.length / tier.minQuantity);
    if (bundleCount < 1) continue;

    const discountedQuantity = bundleCount * tier.minQuantity;
    const discountedUnits = remaining.splice(0, discountedQuantity);
    const bundleSubtotal = discountedUnits.reduce((sum, price) => sum + price, 0);
    const tierDiscount = Math.round((bundleSubtotal * tier.discountPercent) / 100);
    discountPence += tierDiscount;
    bundles.push({
      minQuantity: tier.minQuantity,
      discountPercent: tier.discountPercent,
      bundleCount,
      discountedQuantity,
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
