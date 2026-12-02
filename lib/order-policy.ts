import { parseUkLocalDateTime } from "@/lib/collection";

export type OrderPaymentState = {
  status: string;
  paymentStatus: string;
};

export function canRecordCollectionPayment(order: OrderPaymentState) {
  return order.paymentStatus === "UNPAID" && ["PENDING_REVIEW", "CONFIRMED"].includes(order.status);
}

export function canFulfilOrder(order: OrderPaymentState) {
  return order.paymentStatus === "PAID" && ["PENDING_REVIEW", "CONFIRMED"].includes(order.status);
}

export function canCancelOrder(order: OrderPaymentState) {
  return order.paymentStatus !== "PAID" && !["CANCELLED", "EXPIRED"].includes(order.status);
}

export function collectionOrderExpiryAt(date: Date, endTime: string) {
  return parseUkLocalDateTime(`${date.toISOString().slice(0, 10)}T${endTime}`);
}
