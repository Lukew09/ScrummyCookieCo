import Link from "next/link";
import Image from "next/image";
import { AddToBasketButton } from "@/components/add-to-basket-button";
import type { CookieProduct } from "@/lib/products";

export function ProductCard({ product }: { product: CookieProduct }) {
  return (
    <article className="lift-on-hover group">
      <Link aria-label={`View ${product.name}`} className="block" href={`/shop/${product.slug}`}>
        <div className="relative aspect-[4/4.5] overflow-hidden rounded-[1.6rem] border border-[var(--line)] bg-[var(--blush-pink)]">
          {product.imageDataUrl ? <Image src={product.imageDataUrl} alt={product.imageAlt} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" /> : <div aria-label={product.imageAlt} className={`photo-placeholder h-full w-full transition-transform duration-500 group-hover:scale-[1.04] ${product.imageClass}`} role="img" />}
          {!product.imageDataUrl && <span className="absolute left-4 top-4 rounded-full bg-[var(--vanilla-cream)]/95 px-3 py-1.5 font-[var(--font-heading)] text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[var(--scrummy-navy)]">Demo preview</span>}
          <span className="absolute bottom-4 right-4 rounded-full bg-[var(--scrummy-navy)] px-4 py-2 font-[var(--font-heading)] text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-white">View details ↗</span>
        </div>
        <div className="flex items-start justify-between gap-4 pt-5">
          <div><p className="eyebrow !text-[0.58rem]">{product.category}</p><h3 className="mt-2 font-[var(--font-heading)] text-2xl font-semibold tracking-[-0.025em]">{product.name}</h3><p className="mt-2 max-w-[17rem] text-xs leading-5 text-[var(--chocolate-soft)]">{product.shortDescription}</p></div>
          <span className="shrink-0 pt-1 text-right text-[0.7rem] font-semibold text-[var(--chocolate-soft)]">{product.pricePence == null ? "Price TBC" : new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(product.pricePence / 100)}</span>
        </div>
      </Link>
      <div className="mt-4"><AddToBasketButton slug={product.slug} /></div>
    </article>
  );
}
