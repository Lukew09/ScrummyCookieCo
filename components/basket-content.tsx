"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { calculateCookieDeals, type DealTier } from "@/lib/deals";
import type { CookieProduct } from "@/lib/products";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function BasketContent({ products, dealTiers, largeOrderThreshold }: { products: CookieProduct[]; dealTiers: DealTier[]; largeOrderThreshold: number }) {
  const { items, hydrated, setQuantity, removeItem } = useCart();
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const productMap = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);
  const validItems = items.flatMap((item) => {
    const product = productMap.get(item.slug);
    return product ? [{ ...item, product }] : [];
  });
  const pricedItems = validItems.filter((item) => typeof item.product.pricePence === "number");
  const allPricesKnown = pricedItems.length === validItems.length;
  const pricedSubtotalPence = pricedItems.reduce((sum, item) => sum + item.product.pricePence! * item.quantity, 0);
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const isLargeOrder = itemCount >= largeOrderThreshold;
  const calculation = allPricesKnown ? calculateCookieDeals(validItems.map(({ product, quantity }) => ({
    slug: product.slug, quantity, unitPricePence: product.pricePence!, excludeFromDeals: product.excludeFromDeals,
  })), dealTiers) : null;

  if (!hydrated) return <p className="py-12 text-sm text-[var(--chocolate-soft)]">Loading your basket…</p>;
  if (validItems.length === 0) return <div className="rounded-3xl border border-[var(--line)] bg-[var(--paper)] px-6 py-14 text-center">
    <p className="font-serif text-3xl">Your basket is taking a little break.</p>
    <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[var(--chocolate-soft)]">There&apos;s nothing in it just yet. Explore the cookie collection to add something.</p>
    <Link className="contrast-button mt-7 inline-flex rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider" href="/shop">Browse cookies</Link>
  </div>;

  return <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
    {isLargeOrder && !noticeDismissed && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrummy-navy)]/65 p-5" role="presentation"><section role="alertdialog" aria-modal="true" aria-labelledby="large-order-title" aria-describedby="large-order-description" className="w-full max-w-lg rounded-3xl bg-[var(--paper)] p-7 shadow-2xl sm:p-9"><p className="eyebrow">A quick note about larger orders</p><h2 id="large-order-title" className="mt-3 font-serif text-3xl">A little extra time may be needed.</h2><p id="large-order-description" className="mt-4 text-sm leading-7 text-[var(--chocolate-soft)]">Your order can still be placed successfully. For orders of {largeOrderThreshold} cookies or more, the owner may contact you to agree a suitable collection date. Larger orders may require additional preparation time.</p><button type="button" autoFocus onClick={() => setNoticeDismissed(true)} className="contrast-button mt-7 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider">I understand</button></section></div>}
    <div className="space-y-4">{validItems.map(({ product, quantity }) => <article className="flex gap-4 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4 sm:gap-6 sm:p-5" key={product.slug}>
      {product.imageDataUrl ? <Image src={product.imageDataUrl} alt={product.imageAlt} width={128} height={144} unoptimized className="h-28 w-24 shrink-0 rounded-xl object-cover sm:h-36 sm:w-32" /> : <div aria-label={product.imageAlt} className={`photo-placeholder h-28 w-24 shrink-0 rounded-xl sm:h-36 sm:w-32 ${product.imageClass}`} role="img" />}
      <div className="min-w-0 flex-1"><p className="eyebrow !text-[0.56rem]">{product.category}</p><h2 className="mt-1 font-serif text-xl">{product.name}</h2>
        <p className="mt-1 text-xs text-[var(--chocolate-soft)]">{typeof product.pricePence === "number" ? `${gbp.format(product.pricePence / 100)} each · ${gbp.format((product.pricePence * quantity) / 100)}` : "Price to be confirmed"}</p>
        {product.excludeFromDeals && <p className="mt-1 text-xs font-semibold text-[var(--chocolate-soft)]">Excluded from multi-buy deals</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div className="inline-flex items-center rounded-full border border-[var(--line)] p-1">
          <button aria-label={`Decrease ${product.name} quantity`} className="h-8 w-8 rounded-full hover:bg-[var(--cream-deep)] disabled:opacity-40" disabled={quantity <= 1} onClick={() => setQuantity(product.slug, quantity - 1)} type="button">−</button>
          <output aria-live="polite" className="w-8 text-center text-sm tabular-nums">{quantity}</output>
          <button aria-label={`Increase ${product.name} quantity`} className="h-8 w-8 rounded-full hover:bg-[var(--cream-deep)] disabled:opacity-40" disabled={quantity >= 20} onClick={() => setQuantity(product.slug, quantity + 1)} type="button">+</button>
        </div><button className="text-xs font-semibold text-[var(--chocolate-soft)] underline underline-offset-4 hover:text-[var(--caramel)]" onClick={() => removeItem(product.slug)} type="button">Remove</button></div>
      </div>
    </article>)}</div>
    <aside className="h-fit rounded-3xl bg-[var(--cream-deep)] p-6 sm:p-8"><p className="eyebrow">Basket summary</p><h2 className="mt-2 font-serif text-3xl">Your selection</h2>
      {isLargeOrder && <div role="status" className="mt-5 rounded-xl border border-[var(--biscuit)] bg-white p-4 text-sm leading-6 text-[var(--scrummy-navy)]"><strong className="block">A little extra time may be needed</strong><p className="mt-1">Your order can still be placed successfully. For orders of {largeOrderThreshold} cookies or more, the owner may contact you to agree a suitable collection date. Larger orders may require additional preparation time.</p></div>}
      <div className="mt-6 flex justify-between border-b border-[var(--line)] pb-4 text-sm"><span>Items</span><strong>{itemCount}</strong></div>
      <div className="flex justify-between py-3 text-sm"><span>Subtotal</span><strong>{gbp.format(pricedSubtotalPence / 100)}</strong></div>
      {calculation && calculation.discountPence > 0 && <div className="flex justify-between border-t border-[var(--line)] py-3 text-sm text-green-800"><span>Multi-buy savings</span><strong>−{gbp.format(calculation.discountPence / 100)}</strong></div>}
      <div className="flex justify-between border-t border-[var(--line)] py-4 text-sm"><span>{allPricesKnown ? "Estimated total" : "Total to be confirmed"}</span><strong>{allPricesKnown && calculation ? gbp.format(calculation.totalPence / 100) : "To be confirmed"}</strong></div>
      {calculation && calculation.bundles.length > 0 && <div className="rounded-xl bg-white/70 p-3 text-xs leading-5"><strong>You’ve unlocked:</strong>{calculation.bundles.map((bundle) => <p key={bundle.minQuantity}>{bundle.bundleCount} × {bundle.minQuantity}-cookie deal ({bundle.discountType === "PERCENTAGE" ? `${bundle.discountValue}% off` : bundle.discountType === "FIXED_AMOUNT" ? `£${(bundle.discountValue / 100).toFixed(2)} off per bundle` : `rounded down to £${(bundle.discountValue / 100).toFixed(2)}`})</p>)}</div>}
      {!allPricesKnown && <p className="mt-2 text-xs leading-5 text-[var(--chocolate-soft)]">One or more products still need a confirmed price. Your final total and any applicable savings will be confirmed once all prices are set.</p>}
      <p className="mt-3 text-xs leading-5 text-[var(--chocolate-soft)]">Multi-buy deals combine eligible flavours. Some premium or seasonal cookies may be excluded.</p>
      <Link className="button-primary mt-6 inline-flex w-full justify-center rounded-full px-6 py-4 text-[0.68rem] font-bold uppercase tracking-wider transition-colors" href="/checkout">Continue to checkout</Link>
    </aside>
  </div>;
}
