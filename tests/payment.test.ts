import assert from "node:assert/strict";
import test from "node:test";
import { calculateOrderTotal, isSuccessfulCheckoutEvent, shouldReleaseExpiredCheckout } from "../lib/payment";

test("calculates a GBP total from server-side unit prices", () => {
  assert.equal(calculateOrderTotal([
    { quantity: 2, unitPricePence: 250 },
    { quantity: 1, unitPricePence: 325 },
  ]), 825);
});

test("rejects missing or invalid product prices", () => {
  assert.throws(() => calculateOrderTotal([{ quantity: 1, unitPricePence: null }]), /PRODUCT_PRICE_UNAVAILABLE/);
  assert.throws(() => calculateOrderTotal([{ quantity: 0, unitPricePence: 250 }]), /PRODUCT_PRICE_UNAVAILABLE/);
});

test("rejects unsafe order totals", () => {
  assert.throws(() => calculateOrderTotal([{ quantity: Number.MAX_SAFE_INTEGER, unitPricePence: 2 }]), /ORDER_TOTAL_INVALID/);
});

test("only a successful Stripe Checkout webhook with paid status confirms payment", () => {
  assert.equal(isSuccessfulCheckoutEvent("checkout.session.completed", "paid"), true);
  assert.equal(isSuccessfulCheckoutEvent("checkout.session.completed", "unpaid"), false);
  assert.equal(isSuccessfulCheckoutEvent("checkout.session.async_payment_succeeded", "paid"), true);
  assert.equal(isSuccessfulCheckoutEvent("browser.redirect", "paid"), false);
});

test("only expired unpaid or failed sessions release a reservation", () => {
  assert.equal(shouldReleaseExpiredCheckout("checkout.session.expired", "PENDING"), true);
  assert.equal(shouldReleaseExpiredCheckout("checkout.session.expired", "FAILED"), true);
  assert.equal(shouldReleaseExpiredCheckout("checkout.session.expired", "PAID"), false);
  assert.equal(shouldReleaseExpiredCheckout("checkout.session.completed", "PENDING"), false);
});
