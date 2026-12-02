"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";

type PreviewResponse = { message?: string; itemCount?: number };

export function CheckoutPreview() {
  const { items, hydrated } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comments, setComments] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult("");
    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, customer: { name, email, comments } }),
      });
      const data = (await response.json()) as PreviewResponse;
      setResult(data.message ?? (response.ok ? "Preview generated." : "Unable to validate this basket."));
    } catch {
      setResult("We couldn't reach the demo order validator. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!hydrated) return <p className="py-10 text-sm">Loading your basket…</p>;
  if (items.length === 0) return <div className="rounded-2xl bg-[var(--paper)] p-7"><p className="text-sm">Your basket is empty.</p><Link className="mt-4 inline-block text-sm font-bold underline" href="/shop">Browse cookies</Link></div>;

  return (
    <div className="grid gap-9 lg:grid-cols-[1fr_0.8fr]">
      <form className="space-y-5 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 sm:p-8" onSubmit={submit}>
        <div><label className="eyebrow mb-2 block" htmlFor="customer-name">Your name</label><input autoComplete="name" className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="customer-name" maxLength={100} onChange={(event) => setName(event.target.value)} required value={name}/></div>
        <div><label className="eyebrow mb-2 block" htmlFor="customer-email">Email address</label><input autoComplete="email" className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="customer-email" maxLength={254} onChange={(event) => setEmail(event.target.value)} required type="email" value={email}/></div>
        <div><label className="eyebrow mb-2 block" htmlFor="order-comments">Special requests or comments (optional)</label><textarea className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="order-comments" maxLength={1000} onChange={(event) => setComments(event.target.value)} rows={4} value={comments}/></div>
        <button className="w-full rounded-full bg-[var(--chocolate)] px-6 py-4 text-[0.68rem] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--caramel)] disabled:cursor-wait disabled:opacity-60" disabled={busy || items.length === 0} type="submit">{busy ? "Validating basket…" : "Validate demo order"}</button>
        {result && <p aria-live="polite" className="rounded-xl bg-[var(--cream-deep)] p-4 text-sm leading-6 text-[var(--chocolate)]" role="status">{result}</p>}
      </form>
      <aside className="h-fit rounded-3xl bg-[var(--cream-deep)] p-6 sm:p-8">
        <p className="eyebrow">Before you continue</p>
        <h2 className="mt-2 font-serif text-3xl">A few things to know</h2>
        <ul className="mt-5 space-y-3 text-sm leading-6 text-[var(--chocolate-soft)]">
          <li>• Product prices are still to be confirmed.</li>
          <li>• Collection address, dates and time slots have not been configured.</li>
          <li>• Ingredient and allergen details must be approved by the business owner.</li>
          <li>• This is a demonstration only. No order is stored, sent or paid for.</li>
        </ul>
        <Link className="mt-7 inline-block text-xs font-bold underline underline-offset-4" href="/basket">← Return to basket</Link>
      </aside>
    </div>
  );
}
