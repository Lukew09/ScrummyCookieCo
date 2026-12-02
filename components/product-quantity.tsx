"use client";

import { useState } from "react";

export function ProductQuantity() {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="mt-8">
      <label className="eyebrow mb-3 block !text-[0.6rem]" htmlFor="demo-quantity">Quantity preview</label>
      <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--paper)] p-1">
        <button
          aria-label="Decrease quantity"
          className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-[var(--cream-deep)] disabled:cursor-not-allowed disabled:opacity-35"
          disabled={quantity <= 1}
          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          type="button"
        >
          −
        </button>
        <output className="w-10 text-center text-sm font-semibold tabular-nums" htmlFor="demo-quantity">{quantity}</output>
        <button
          aria-label="Increase quantity"
          className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-[var(--cream-deep)]"
          onClick={() => setQuantity((current) => Math.min(20, current + 1))}
          type="button"
        >
          +
        </button>
      </div>
      <p className="mt-3 max-w-sm text-xs leading-5 text-[var(--chocolate-soft)]">This is a quantity-selection preview only. Basket and ordering functionality is planned for Stage 3.</p>
    </div>
  );
}
