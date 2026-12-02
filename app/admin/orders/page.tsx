import { redirect } from "next/navigation";
import { markOrderPaidAction, retryOrderEmailsAction, updateOrderStatusAction } from "@/app/admin/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expirePastCollectionOrders } from "@/lib/order-expiry";

const statuses = ["PENDING_REVIEW", "CONFIRMED", "FULFILLED", "CANCELLED", "EXPIRED"] as const;
type Props = { searchParams: Promise<{ status?: string; updated?: string; paid?: string; emails?: string; error?: string }> };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  PENDING_REVIEW: "Pending review", CONFIRMED: "Confirmed", FULFILLED: "Fulfilled",
  CANCELLED: "Cancelled", EXPIRED: "Expired",
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  await expirePastCollectionOrders();
  const params = await searchParams;
  const status = statuses.includes(params.status as typeof statuses[number]) ? params.status as typeof statuses[number] : undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true, collectionSlot: true, emailOutbox: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <a href="/admin" className="text-xs font-bold underline">← Dashboard</a>
        <p className="eyebrow mt-8">Customer activity</p>
        <h1 className="display-heading mt-2 text-5xl">Orders</h1>
        <p className="mt-3 text-sm text-[var(--chocolate-soft)]">Manage customer orders, collection arrangements and payments received at collection.</p>
        {params.updated === "1" && <p role="status" className="mt-4 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-900">Order status saved successfully.</p>}
        {params.paid === "1" && <p role="status" className="mt-4 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-900">Payment recorded successfully.</p>}
        {params.emails === "checked" && <p role="status" className="mt-4 rounded-xl bg-[var(--blush-pink)] p-3 text-sm">Email delivery was checked. Review the delivery statuses on the order below.</p>}
        {params.error === "capacity" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">This collection slot has no remaining capacity, so the cancelled order cannot be reopened.</p>}
        {params.error === "missing" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">This order could not be found.</p>}
        {params.error === "conflict" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">This order was changed by another admin. Refresh and try again.</p>}
        {params.error === "save" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">The order status could not be saved. Please try again.</p>}
        {params.error === "payment" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">Record payment as received before marking an order as fulfilled.</p>}
        {params.error === "payment-conflict" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">Payment could not be recorded. The order may already be paid, cancelled or expired.</p>}
        {params.error === "refund" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">This order has been paid. Record a refund before cancelling it; refund handling is not yet available in this stage.</p>}
        {params.error === "expired" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">This order has expired and cannot be reopened.</p>}

        <form method="get" className="mt-6 flex flex-wrap items-center gap-3">
          <label htmlFor="status-filter" className="eyebrow">Filter by status</label>
          <select id="status-filter" name="status" defaultValue={status || "ALL"} className="rounded-xl border border-[var(--line)] bg-white p-2 text-sm">
            <option value="ALL">All statuses</option>
            {statuses.map((value) => <option key={value} value={value}>{statusLabel[value]}</option>)}
          </select>
          <button className="rounded-full bg-[var(--scrummy-navy)] px-4 py-2 text-xs font-bold text-white">Filter</button>
          <a href="/admin/orders" className="text-xs underline">Clear</a>
        </form>

        {orders.length === 0 ? <p className="mt-8 rounded-2xl bg-[var(--paper)] p-7 text-sm">No orders match this filter.</p> : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="brand-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="eyebrow">Order</p><h2 className="font-[var(--font-heading)] text-2xl font-semibold">{order.orderNumber}</h2><p className="mt-1 text-xs">{order.customerName} · {order.customerEmail} · {order.createdAt.toLocaleString("en-GB")}</p></div>
                  <span className="brand-pill">{statusLabel[order.status]}</span>
                </div>
                {order.collectionSlot && <p className="mt-3 text-sm font-semibold text-[var(--chocolate-soft)]">Collection: {order.collectionSlot.date.toLocaleDateString("en-GB", { timeZone: "Europe/London" })} · {order.collectionSlot.startTime}–{order.collectionSlot.endTime}</p>}
                <ul className="mt-4 space-y-1 text-sm">{order.items.map((item) => <li key={item.id}>{item.quantity} × {item.productName}{item.unitPricePence !== null ? ` · £${(item.unitPricePence / 100).toFixed(2)} each` : ""}</li>)}</ul>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 rounded-xl bg-[var(--blush-pink)] p-4 text-sm">
                  <p><strong>Order total:</strong> {order.totalPence === null ? "To be confirmed" : `£${(order.totalPence / 100).toFixed(2)}`}</p>
                  <p><strong>Payment:</strong> {order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus === "REFUNDED" ? "Refunded" : "Unpaid"}</p>
                  <p><strong>Method:</strong> {order.paymentMethod === "CASH" ? "Cash on collection" : order.paymentMethod === "CARD" ? "Card on collection" : "Not recorded"}</p>
                </div>
                {order.comments && <p className="mt-3 rounded-xl bg-[var(--vanilla-cream)] p-3 text-sm">Customer note: {order.comments}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-4">
                  {order.paymentStatus === "UNPAID" && ["PENDING_REVIEW", "CONFIRMED"].includes(order.status) && (
                    <form action={markOrderPaidAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={order.id}/><input type="hidden" name="returnStatus" value={status || "ALL"}/>
                      <button className="rounded-full border border-[var(--scrummy-navy)] px-4 py-2 text-xs font-semibold text-[var(--scrummy-navy)] hover:bg-[var(--blush-pink)]">Record payment received</button>
                    </form>
                  )}
                  {order.status !== "EXPIRED" && <form action={updateOrderStatusAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={order.id}/><input type="hidden" name="returnStatus" value={status || "ALL"}/>
                    <label htmlFor={`status-${order.id}`} className="eyebrow">Order status</label>
                    <select id={`status-${order.id}`} name="status" defaultValue={order.status} className="rounded-xl border border-[var(--line)] p-2 text-sm">
                      <option value="PENDING_REVIEW">Pending review</option><option value="CONFIRMED">Confirmed</option><option value="FULFILLED" disabled={order.paymentStatus !== "PAID"}>Fulfilled {order.paymentStatus !== "PAID" ? "(payment required)" : ""}</option><option value="CANCELLED" disabled={order.paymentStatus === "PAID"}>Cancelled{order.paymentStatus === "PAID" ? " (refund required)" : ""}</option>
                    </select>
                    <button className="rounded-full bg-[var(--scrummy-navy)] px-4 py-2 text-xs font-bold text-white">Save status</button>
                  </form>}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[.7rem] text-[var(--chocolate-soft)]">Emails: {order.emailOutbox.length === 0 ? "Not queued" : order.emailOutbox.map((email) => `${email.type === "CUSTOMER_CONFIRMATION" ? "Customer" : "Business"} ${email.status.toLowerCase()}`).join(" · ")}</p>
                  {order.emailOutbox.some((email) => email.status !== "SENT") && <form action={retryOrderEmailsAction}><input type="hidden" name="id" value={order.id}/><button className="text-xs font-semibold underline">Retry email delivery</button></form>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
