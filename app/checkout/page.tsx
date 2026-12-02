import type { Metadata } from "next";
import { CheckoutPreview } from "@/components/checkout-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12">
        <p className="eyebrow mb-4">Your Scrummy order</p>
        <h1 className="display-heading text-6xl sm:text-7xl">Checkout <span className="brand-script text-[var(--dusty-pink)]">with love.</span></h1>
        <p className="mb-10 mt-5 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">Enter sample customer details to try the server-side basket validation. This does not submit a real order or send an email.</p>
        <CheckoutPreview />
      </main>
      <SiteFooter />
    </div>
  );
}
