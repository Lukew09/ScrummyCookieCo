"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";

type CollectionSlot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  remaining: number;
};
type AvailabilityResponse = { slots?: CollectionSlot[]; schedulingConfigured?: boolean; message?: string };
type PreviewResponse = { message?: string; itemCount?: number };

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function CheckoutPreview() {
  const { items, hydrated } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comments, setComments] = useState("");
  const [slots, setSlots] = useState<CollectionSlot[]>([]);
  const [schedulingConfigured, setSchedulingConfigured] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as AvailabilityResponse;
        if (!response.ok) throw new Error(data.message ?? "Collection availability could not be loaded.");
        if (active) {
          setSlots(data.slots ?? []);
          setSchedulingConfigured(data.schedulingConfigured === true);
        }
      })
      .catch(() => {
        if (active) setAvailabilityMessage("Collection availability could not be loaded. Please refresh before continuing.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult("");
    if (schedulingConfigured && !selectedSlotId) {
      setResult("Please choose an available collection date and time.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          collectionSlotId: selectedSlotId || undefined,
          customer: { name, email, comments },
        }),
      });
      const data = (await response.json()) as PreviewResponse;
      setResult(data.message ?? (response.ok ? "Preview generated." : "Unable to validate this basket."));
      if (response.ok && selectedSlotId && data.itemCount) {
        setSlots((current) => current.map((slot) => slot.id === selectedSlotId ? { ...slot, remaining: Math.max(0, slot.remaining - 1) } : slot).filter((slot) => slot.remaining > 0));
        setSelectedSlotId("");
      }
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
        {schedulingConfigured && <div>
          <label className="eyebrow mb-2 block" htmlFor="collection-slot">Collection date and time</label>
          <select id="collection-slot" required value={selectedSlotId} onChange={(event) => setSelectedSlotId(event.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]">
            <option value="">Choose a collection slot</option>
            {slots.map((slot) => <option key={slot.id} value={slot.id}>{formatDate(slot.date)} · {slot.startTime}–{slot.endTime} ({slot.remaining} {slot.remaining === 1 ? "space" : "spaces"} left)</option>)}
          </select>
          {slots.length === 0 && <p className="mt-2 text-sm text-[var(--chocolate-soft)]">There are currently no collection slots available. Please check back soon.</p>}
        </div>}
        {availabilityMessage && <p role="status" className="text-sm text-[var(--chocolate-soft)]">{availabilityMessage}</p>}
        <div><label className="eyebrow mb-2 block" htmlFor="order-comments">Special requests or comments (optional)</label><textarea className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--caramel)]" id="order-comments" maxLength={1000} onChange={(event) => setComments(event.target.value)} rows={4} value={comments}/></div>
        <button className="w-full rounded-full bg-[var(--chocolate)] px-6 py-4 text-[0.68rem] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--caramel)] disabled:cursor-not-allowed disabled:opacity-50" disabled={busy || (schedulingConfigured && slots.length === 0)} type="submit">{busy ? "Validating basket…" : "Validate demo order"}</button>
        {result && <p aria-live="polite" className="rounded-xl bg-[var(--cream-deep)] p-4 text-sm leading-6 text-[var(--chocolate)]" role="status">{result}</p>}
      </form>
      <aside className="h-fit rounded-3xl bg-[var(--cream-deep)] p-6 sm:p-8">
        <p className="eyebrow">Before you continue</p><h2 className="mt-2 font-serif text-3xl">A few things to know</h2>
        <ul className="mt-5 space-y-3 text-sm leading-6 text-[var(--chocolate-soft)]">
          <li>• Configured product prices are shown in your basket for demonstration purposes; products without a confirmed price are flagged separately.</li>
          <li>• Collection dates and time windows are subject to the capacity configured by the business.</li>
          <li>• A collection slot is reserved only when the demo submission is saved successfully.</li>
          <li>• Ingredient and allergen details must be approved by the business owner.</li>
          <li>• This is a demonstration only. A submission is not an accepted order and no payment or collection is arranged.</li>
        </ul>
        <Link className="mt-7 inline-block text-xs font-bold underline underline-offset-4" href="/basket">← Return to basket</Link>
      </aside>
    </div>
  );
}
