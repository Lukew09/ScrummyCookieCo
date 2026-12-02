import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductQuantity } from "@/components/product-quantity";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProductBySlug, products } from "@/lib/products";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  return {
    title: product ? product.name : "Cookie not found",
    description: product?.shortDescription,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-16 lg:px-12">
        <Link className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--chocolate-soft)] transition-colors hover:text-[var(--caramel)]" href="/shop">← Back to all cookies</Link>
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:items-start md:gap-16">
          <div className="relative aspect-[4/4.6] overflow-hidden rounded-[1.6rem]">
            <div aria-label={product.imageAlt} className={`photo-placeholder h-full w-full ${product.imageClass}`} role="img" />
            <span className="absolute left-5 top-5 rounded-full bg-[var(--paper)]/90 px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.15em]">Demo preview</span>
          </div>
          <div className="py-2 md:py-8">
            <p className="eyebrow">{product.category} collection</p>
            <h1 className="display-heading mt-5 text-5xl sm:text-6xl">{product.name}</h1>
            <p className="mt-6 text-sm leading-7 text-[var(--chocolate-soft)]">{product.description}</p>
            <div className="mt-8 border-y border-[var(--line)] py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--chocolate-soft)]">Price</p>
              <p className="mt-2 font-serif text-3xl">To be confirmed</p>
            </div>
            <ProductQuantity />
            <div className="mt-8 rounded-2xl bg-[var(--cream-deep)] p-5">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--chocolate)]">Product information to follow</p>
              <p className="mt-3 text-xs leading-6 text-[var(--chocolate-soft)]">The final ingredients, allergen information, product weight, price and availability have not yet been supplied by the owner. No dietary or allergen claims can be made from this demo listing.</p>
            </div>
            <p className="mt-6 text-xs leading-5 text-[var(--chocolate-soft)]">This page is a design preview. Purchasing is not available yet; the basket and order flow are planned for Stage 3.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
