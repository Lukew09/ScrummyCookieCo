import test from "node:test";
import assert from "node:assert/strict";
import { calculateCookieDeals } from "../lib/deals";

const tiers = [
  { minQuantity: 4, discountPercent: 5 },
  { minQuantity: 6, discountPercent: 10 },
];

test("applies the largest bundle first and then the next qualifying bundle", () => {
  const result = calculateCookieDeals(
    [{ slug: "mixed", quantity: 10, unitPricePence: 200 }],
    tiers,
  );
  assert.equal(result.subtotalPence, 2000);
  assert.equal(result.discountPence, 160);
  assert.equal(result.totalPence, 1840);
  assert.deepEqual(result.bundles.map((bundle) => [bundle.minQuantity, bundle.discountedQuantity]), [[6, 6], [4, 4]]);
});

test("combines eligible quantities across different flavours", () => {
  const result = calculateCookieDeals(
    [
      { slug: "choc-chip", quantity: 2, unitPricePence: 200 },
      { slug: "biscoff", quantity: 2, unitPricePence: 250 },
      { slug: "double-choc", quantity: 2, unitPricePence: 225 },
    ],
    tiers,
  );
  assert.equal(result.eligibleQuantity, 6);
  assert.equal(result.discountPence, 135);
});

test("excludes selected products from the deal threshold and discount", () => {
  const result = calculateCookieDeals(
    [
      { slug: "standard", quantity: 4, unitPricePence: 200 },
      { slug: "seasonal", quantity: 2, unitPricePence: 400, excludeFromDeals: true },
    ],
    tiers,
  );
  assert.equal(result.subtotalPence, 1600);
  assert.equal(result.eligibleQuantity, 4);
  assert.equal(result.discountPence, 40);
  assert.equal(result.totalPence, 1560);
});

test("does not apply a deal when only excluded products meet the threshold", () => {
  const result = calculateCookieDeals(
    [{ slug: "seasonal", quantity: 6, unitPricePence: 400, excludeFromDeals: true }],
    tiers,
  );
  assert.equal(result.discountPence, 0);
  assert.equal(result.totalPence, 2400);
});

test("repeats the largest tier before considering smaller tiers", () => {
  const result = calculateCookieDeals(
    [{ slug: "cookie", quantity: 12, unitPricePence: 200 }],
    tiers,
  );
  assert.equal(result.discountPence, 240);
  assert.deepEqual(result.bundles.map((bundle) => [bundle.minQuantity, bundle.bundleCount]), [[6, 2]]);
});

test("returns no discount when no deal tier qualifies", () => {
  const result = calculateCookieDeals(
    [{ slug: "cookie", quantity: 3, unitPricePence: 200 }],
    tiers,
  );
  assert.equal(result.discountPence, 0);
  assert.equal(result.totalPence, 600);
});
