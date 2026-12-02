import type { Metadata } from "next";
import { CheckoutPreview } from "@/components/checkout-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Secure checkout" };

export default function CheckoutPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20 lg:px-12">
        <p className="eyebrow mb-4">Secure payment</p>
        <h1 className="display-heading text-6xl sm:text-7xl">Checkout <span className="italic text-[var(--caramel)]">securely.</span></h1>
        <p className="mb-10 mt-5 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">Enter your details and choose a collection slot. You will be redirected to Stripe to complete your payment securely.</p>
        <CheckoutPreview />
      </main>
      <SiteFooter />
    </div>
  );
}
