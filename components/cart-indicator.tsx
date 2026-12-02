"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartIndicator() {
  const { itemCount, hydrated } = useCart();
  return (
    <Link aria-label={hydrated ? `Basket, ${itemCount} items` : "Basket"} className="relative inline-flex items-center gap-2 rounded-full bg-[var(--chocolate)] px-4 py-2.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[var(--caramel)]" href="/basket">
      <span aria-hidden="true">♧</span> Basket
      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--caramel-light)] px-1.5 py-0.5 text-[0.62rem] text-[var(--chocolate)]">{hydrated ? itemCount : "–"}</span>
    </Link>
  );
}
