import Link from "next/link";
import { AddToBasketButton } from "@/components/add-to-basket-button";
import type { CookieProduct } from "@/lib/products";

export function ProductCard({ product }: { product: CookieProduct }) {
  return (
    <article className="lift-on-hover group">
      <Link aria-label={`View ${product.name} (demo product)`} className="block" href={`/shop/${product.slug}`}>
        <div className="relative aspect-[4/4.5] overflow-hidden rounded-[1.35rem]">
          <div aria-label={product.imageAlt} className={`photo-placeholder h-full w-full transition-transform duration-500 group-hover:scale-[1.04] ${product.imageClass}`} role="img" />
          <span className="absolute left-4 top-4 rounded-full bg-[var(--paper)]/90 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[var(--chocolate)]">Demo preview</span>
          <span className="absolute bottom-4 right-4 rounded-full bg-[var(--chocolate)] px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white">View details ↗</span>
        </div>
        <div className="flex items-start justify-between gap-4 pt-5">
          <div><p className="eyebrow !text-[0.58rem]">{product.category}</p><h3 className="mt-2 font-serif text-2xl tracking-[-0.04em]">{product.name}</h3><p className="mt-2 max-w-[17rem] text-xs leading-5 text-[var(--chocolate-soft)]">{product.shortDescription}</p></div>
          <span className="shrink-0 pt-1 text-right text-[0.7rem] font-semibold text-[var(--chocolate-soft)]">{product.pricePence == null ? "Price TBC" : new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(product.pricePence / 100)}</span>
        </div>
      </Link>
      <div className="mt-4"><AddToBasketButton slug={product.slug} /></div>
    </article>
  );
}
