import assert from "node:assert/strict";
import test from "node:test";
import { canCancelOrder, canFulfilOrder, canRecordCollectionPayment, collectionOrderExpiryAt } from "../lib/order-policy";

test("collection payment can only be recorded for unpaid, active orders", () => {
  assert.equal(canRecordCollectionPayment({ status: "PENDING_REVIEW", paymentStatus: "UNPAID" }), true);
  assert.equal(canRecordCollectionPayment({ status: "CONFIRMED", paymentStatus: "UNPAID" }), true);
  assert.equal(canRecordCollectionPayment({ status: "CANCELLED", paymentStatus: "UNPAID" }), false);
  assert.equal(canRecordCollectionPayment({ status: "EXPIRED", paymentStatus: "UNPAID" }), false);
  assert.equal(canRecordCollectionPayment({ status: "CONFIRMED", paymentStatus: "PAID" }), false);
});

test("an order cannot be fulfilled before payment is recorded", () => {
  assert.equal(canFulfilOrder({ status: "CONFIRMED", paymentStatus: "UNPAID" }), false);
  assert.equal(canFulfilOrder({ status: "CONFIRMED", paymentStatus: "PAID" }), true);
  assert.equal(canFulfilOrder({ status: "CANCELLED", paymentStatus: "PAID" }), false);
});

test("paid orders cannot be cancelled without a refund workflow", () => {
  assert.equal(canCancelOrder({ status: "CONFIRMED", paymentStatus: "UNPAID" }), true);
  assert.equal(canCancelOrder({ status: "CONFIRMED", paymentStatus: "PAID" }), false);
  assert.equal(canCancelOrder({ status: "EXPIRED", paymentStatus: "UNPAID" }), false);
});

test("collection reservation expires at the end of its UK-local collection window", () => {
  assert.equal(
    collectionOrderExpiryAt(new Date("2026-07-15T00:00:00.000Z"), "16:30")?.toISOString(),
    "2026-07-15T15:30:00.000Z",
  );
  assert.equal(
    collectionOrderExpiryAt(new Date("2026-01-15T00:00:00.000Z"), "16:30")?.toISOString(),
    "2026-01-15T16:30:00.000Z",
  );
});
