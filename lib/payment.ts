type PricedItem = { quantity: number; unitPricePence: number | null };

export function calculateOrderTotal(items: PricedItem[]) {
  if (items.length === 0) throw new Error("ORDER_TOTAL_INVALID");
  let total = 0;
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || !Number.isInteger(item.unitPricePence) || (item.unitPricePence ?? 0) < 1) {
      throw new Error("PRODUCT_PRICE_UNAVAILABLE");
    }
    total += item.quantity * item.unitPricePence!;
    if (!Number.isSafeInteger(total)) throw new Error("ORDER_TOTAL_INVALID");
  }
  if (total < 1) throw new Error("ORDER_TOTAL_INVALID");
  return total;
}

export function isSuccessfulCheckoutEvent(eventType: string, paymentStatus: string) {
  return (eventType === "checkout.session.completed" || eventType === "checkout.session.async_payment_succeeded")
    && paymentStatus === "paid";
}

export function shouldReleaseExpiredCheckout(eventType: string, paymentStatus: string) {
  return eventType === "checkout.session.expired" && (paymentStatus === "PENDING" || paymentStatus === "FAILED");
}
