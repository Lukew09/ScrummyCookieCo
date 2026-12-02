import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product-catalogue";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop cookies",
  description: "Explore the Scrummy Cookie Co. demo cookie collection.",
};

export default function ShopPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <section className="border-b border-[var(--line)] bg-[var(--cream-deep)]">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24 lg:px-12">
            <p className="eyebrow mb-5">The Scrummy collection</p>
            <h1 className="display-heading max-w-3xl text-6xl sm:text-7xl">Find your <span className="italic text-[var(--caramel)]">cookie moment.</span></h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">A first look at the cookies we could be bringing to your table. Browse the demo collection while the real menu is being finalised.</p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3">A little something for everyone</p>
              <h2 className="font-serif text-3xl tracking-[-0.04em]">The cookie line-up</h2>
            </div>
            <span className="text-xs text-[var(--chocolate-soft)]">{products.length} demo products</span>
          </div>
          <ProductCatalogue products={products} />
          <div className="mt-12 rounded-2xl border border-[var(--line)] bg-[var(--cream-deep)] p-5 sm:p-7">
            <p className="text-xs leading-6 text-[var(--chocolate-soft)]"><strong className="text-[var(--chocolate)]">Please note:</strong> These are demonstration listings, not products available to purchase. Names, descriptions, photographs, prices, ingredients, allergens and availability must be confirmed by the owner before launch.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
