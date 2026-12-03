"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { calculateCookieDeals, type DealTier } from "@/lib/deals";
import type { CookieProduct } from "@/lib/products";

type CollectionSlot = { id: string; date: string; startTime: string; endTime: string; remaining: number };
type AvailabilityResponse = { slots?: CollectionSlot[]; schedulingConfigured?: boolean; message?: string };
type OrderResponse = { message?: string; itemCount?: number; orderCreated?: boolean; orderNumber?: string };
const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

export function CheckoutPreview({ products, dealTiers }: { products: CookieProduct[]; dealTiers: DealTier[] }) {
  const { items, hydrated, clearCart } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comments, setComments] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "CASH">("CARD");
  const [slots, setSlots] = useState<CollectionSlot[]>([]);
  const [schedulingConfigured, setSchedulingConfigured] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState("");
  const productMap = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);
  const validItems = items.flatMap((item) => {
    const product = productMap.get(item.slug);
    return product ? [{ ...item, product }] : [];
  });
  const allPricesKnown = validItems.length > 0 && validItems.every((item) => typeof item.product.pricePence === "number");
  const pricing = allPricesKnown ? calculateCookieDeals(validItems.map(({ product, quantity }) => ({
    slug: product.slug, quantity, unitPricePence: product.pricePence!, excludeFromDeals: product.excludeFromDeals,
  })), dealTiers) : null;

  useEffect(() => {
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as AvailabilityResponse;
        if (!response.ok) throw new Error(data.message ?? "Collection availability could not be loaded.");
        if (active) { setSlots(data.slots ?? []); setSchedulingConfigured(data.schedulingConfigured === true); }
      })
      .catch(() => { if (active) setAvailabilityMessage("Collection availability could not be loaded. Please refresh before continuing."); });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult("");
    if (!selectedSlotId) { setResult("Please choose an available collection date and time."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, collectionSlotId: selectedSlotId, paymentMethod, customer: { name, email, comments } }),
      });
      const data = (await response.json()) as OrderResponse;
      if (!response.ok || !data.orderCreated || !data.orderNumber) { setResult(data.message ?? "We couldn't place your order. Please try again."); return; }
      setConfirmedOrderNumber(data.orderNumber);
      clearCart();
      setSlots((current) => current.map((slot) => slot.id === selectedSlotId ? { ...slot, remaining: Math.max(0, slot.remaining - 1) } : slot).filter((slot) => slot.remaining > 0));
    } catch {
      setResult("We couldn't reach the order service. Please try again.");
    } finally { setBusy(false); }
  }

  if (!hydrated) return <p className="py-10 text-sm">Loading your basket…</p>;
  if (confirmedOrderNumber) return <section className="brand-card mx-auto max-w-2xl p-8 text-center sm:p-12">
    <span className="brand-script text-5xl text-[var(--dusty-pink)]">Thank you!</span><h2 className="display-heading mt-3 text-4xl">Your order is in.</h2>
    <p className="mt-4 text-sm leading-7">Your order number is <strong>{confirmedOrderNumber}</strong>. We’ve sent your confirmation email if email delivery is configured. Your order is awaiting review.</p>
    <p className="mt-5 rounded-2xl bg-[var(--blush-pink)] p-5 text-sm leading-6"><strong>Payment is upon collection.</strong><br/>You selected {paymentMethod === "CARD" ? "card" : "cash"} payment. Secure online payments are coming soon.</p>
    <Link className="brand-button mt-7" href="/shop">Back to the cookie shop</Link>
  </section>;
  if (items.length === 0) return <div className="rounded-2xl bg-[var(--paper)] p-7"><p className="text-sm">Your basket is empty.</p><Link className="mt-4 inline-block text-sm font-bold underline" href="/shop">Browse cookies</Link></div>;

  return <div className="grid gap-9 lg:grid-cols-[1fr_0.8fr]">
    <form className="space-y-5 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 sm:p-8" onSubmit={submit}>
      <div><label className="eyebrow mb-2 block" htmlFor="customer-name">Your name</label><input autoComplete="name" className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="customer-name" maxLength={100} onChange={(event) => setName(event.target.value)} required value={name}/></div>
      <div><label className="eyebrow mb-2 block" htmlFor="customer-email">Email address</label><input autoComplete="email" className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="customer-email" maxLength={254} onChange={(event) => setEmail(event.target.value)} required type="email" value={email}/></div>
      {schedulingConfigured && <div><label className="eyebrow mb-2 block" htmlFor="collection-slot">Collection date and time</label>
        <select id="collection-slot" required value={selectedSlotId} onChange={(event) => setSelectedSlotId(event.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]">
          <option value="">Choose a collection slot</option>{slots.map((slot) => <option key={slot.id} value={slot.id}>{formatDate(slot.date)} · {slot.startTime}–{slot.endTime} ({slot.remaining} {slot.remaining === 1 ? "space" : "spaces"} left)</option>)}
        </select>{slots.length === 0 && <p className="mt-2 text-sm text-[var(--chocolate-soft)]">There are currently no collection slots available. Please check back soon.</p>}
      </div>}
      {availabilityMessage && <p role="status" className="text-sm text-[var(--chocolate-soft)]">{availabilityMessage}</p>}
      <fieldset className="rounded-2xl border border-[var(--line)] p-4"><legend className="eyebrow px-2">Payment upon collection</legend>
        <p className="mb-3 text-sm leading-6">Secure online payments are coming soon. For now, please choose how you would like to pay when collecting your order.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${paymentMethod === "CARD" ? "border-[var(--scrummy-navy)] bg-[var(--blush-pink)]" : "border-[var(--line)] bg-white"}`}><input checked={paymentMethod === "CARD"} name="payment-method" onChange={() => setPaymentMethod("CARD")} type="radio"/><span className="text-sm font-semibold">Card on collection</span></label>
          <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${paymentMethod === "CASH" ? "border-[var(--scrummy-navy)] bg-[var(--blush-pink)]" : "border-[var(--line)] bg-white"}`}><input checked={paymentMethod === "CASH"} name="payment-method" onChange={() => setPaymentMethod("CASH")} type="radio"/><span className="text-sm font-semibold">Cash on collection</span></label>
        </div>
      </fieldset>
      <div><label className="eyebrow mb-2 block" htmlFor="order-comments">Special requests or comments (optional)</label><textarea className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="order-comments" maxLength={1000} onChange={(event) => setComments(event.target.value)} rows={4} value={comments}/></div>
      <button className="w-full rounded-full bg-[var(--scrummy-navy)] px-6 py-4 text-[0.68rem] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--dusty-pink)] hover:text-[var(--scrummy-navy)] disabled:cursor-not-allowed disabled:opacity-50" disabled={busy || slots.length === 0 || !schedulingConfigured} type="submit">{busy ? "Placing your order…" : "Place order · Pay on collection"}</button>
      {result && <p aria-live="polite" className="rounded-xl bg-[var(--cream-deep)] p-4 text-sm leading-6 text-[var(--chocolate)]" role="alert">{result}</p>}
    </form>
    <aside className="h-fit space-y-5">
      <section className="rounded-3xl bg-[var(--cream-deep)] p-6 sm:p-8"><p className="eyebrow">Order summary</p><h2 className="mt-2 font-serif text-3xl">Your cookies</h2>
        {validItems.map(({ product, quantity }) => <div key={product.slug} className="mt-3 flex justify-between gap-3 text-sm"><span>{quantity} × {product.name}{product.excludeFromDeals ? " (excluded)" : ""}</span><span>{product.pricePence == null ? "TBC" : gbp.format(product.pricePence * quantity / 100)}</span></div>)}
        {pricing ? <><div className="mt-5 flex justify-between border-t border-[var(--line)] pt-4 text-sm"><span>Subtotal</span><strong>{gbp.format(pricing.subtotalPence / 100)}</strong></div>
          {pricing.discountPence > 0 && <div className="mt-2 flex justify-between text-sm text-green-800"><span>Multi-buy savings</span><strong>−{gbp.format(pricing.discountPence / 100)}</strong></div>}
          <div className="mt-3 flex justify-between border-t border-[var(--line)] pt-4 text-sm"><strong>Estimated total</strong><strong>{gbp.format(pricing.totalPence / 100)}</strong></div></> :
          <p className="mt-5 border-t border-[var(--line)] pt-4 text-sm">Your total will be confirmed because one or more cookie prices are not yet set.</p>}
      </section>
      <section className="rounded-3xl bg-[var(--cream-deep)] p-6 sm:p-8"><p className="eyebrow">A little note before you order</p><h2 className="mt-2 font-serif text-3xl">Payments, for now.</h2>
        <p className="mt-4 text-sm leading-7 text-[var(--chocolate-soft)]">Secure online payments are coming soon. You can still place your order today and pay when you collect it, either by card or cash. Your chosen collection slot is reserved when your order is successfully placed.</p>
        <ul className="mt-5 space-y-3 text-sm leading-6 text-[var(--chocolate-soft)]"><li>• Product prices and multi-buy savings are recalculated securely when you place your order.</li><li>• Collection dates and times depend on available capacity.</li><li>• Ingredient and allergen details must be approved by the business owner.</li></ul>
        <Link className="mt-7 inline-block text-xs font-bold underline underline-offset-4" href="/basket">← Return to basket</Link>
      </section>
    </aside>
  </div>;
}
