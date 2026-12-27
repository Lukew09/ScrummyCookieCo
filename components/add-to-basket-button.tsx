"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";

export function AddToBasketButton({ slug, quantity = 1 }: { slug: string; quantity?: number }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem(slug, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button className="inline-flex items-center justify-center rounded-full bg-[var(--scrummy-navy)] px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[var(--dusty-pink)] hover:text-[var(--scrummy-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dusty-pink)]" onClick={handleAdd} type="button">
      {added ? "Added to basket ✓" : "Add to basket ♡"}
    </button>
  );
}
