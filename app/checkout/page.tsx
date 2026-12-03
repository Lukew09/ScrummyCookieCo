import type { Metadata } from "next";
import { CheckoutPreview } from "@/components/checkout-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProducts } from "@/lib/products";
import { getActiveDealTiers } from "@/lib/deal-tiers";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [products, dealTiers] = await Promise.all([getProducts(), getActiveDealTiers()]);
  return <div className="site-shell"><SiteHeader /><main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12">
    <p className="eyebrow mb-4">Your Scrummy order</p>
    <h1 className="display-heading text-6xl sm:text-7xl">Checkout <span className="brand-script text-[var(--dusty-pink)]">with love.</span></h1>
    <p className="mb-10 mt-5 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">Place your order securely with us. Online payments are coming soon; for now, payment is made when you collect your cookies by card or cash.</p>
    <CheckoutPreview products={products} dealTiers={dealTiers} />
  </main><SiteFooter /></div>;
}
