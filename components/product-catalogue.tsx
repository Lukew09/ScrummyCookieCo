"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { CookieProduct } from "@/lib/products";

const filters = ["All cookies", "Signature", "Indulgent", "Seasonal"] as const;
type Filter = (typeof filters)[number];

export function ProductCatalogue({ products }: { products: CookieProduct[] }) {
  const [activeFilter, setActiveFilter] = useState<Filter>("All cookies");
  const visibleProducts = useMemo(
    () => activeFilter === "All cookies"
      ? products
      : products.filter((product) => product.category === activeFilter),
    [activeFilter, products],
  );

  return (
    <div>
      <div aria-label="Filter cookies by category" className="mb-9 flex flex-wrap gap-2" role="group">
        {filters.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              aria-pressed={active}
              className={`rounded-full border px-5 py-3 text-[0.68rem] font-bold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--caramel)] ${active ? "border-[var(--chocolate)] bg-[var(--chocolate)] text-white" : "border-[var(--line)] text-[var(--chocolate-soft)] hover:border-[var(--caramel)]"}`}
              key={filter}
              onClick={() => setActiveFilter(filter)}
              type="button"
            >
              {filter}
            </button>
          );
        })}
      </div>
      {visibleProducts.length > 0 ? (
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {visibleProducts.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      ) : (
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-6 py-10 text-center text-sm text-[var(--chocolate-soft)]">There are no demo products in this category yet.</p>
      )}
      <p aria-live="polite" className="sr-only">{visibleProducts.length} demo products shown.</p>
    </div>
  );
}
