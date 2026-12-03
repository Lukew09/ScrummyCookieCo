"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartIndicator() {
  const { itemCount, hydrated } = useCart();
  return (
    <Link aria-label={hydrated ? `Basket, ${itemCount} items` : "Basket"} className="button-primary relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] transition-colors" href="/basket">
      <span aria-hidden="true">♡</span> Basket
      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--dusty-pink)] px-1.5 py-0.5 text-[0.62rem] text-[var(--chocolate)]">{hydrated ? itemCount : "–"}</span>
    </Link>
  );
}
