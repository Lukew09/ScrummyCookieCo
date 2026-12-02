import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function CheckoutCancelPage() {
  return <div className="site-shell"><SiteHeader/><main className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8"><p className="eyebrow">Checkout not completed</p><h1 className="display-heading mt-4 text-5xl">No payment taken.</h1><p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">You left the secure checkout before completing payment. Your collection reservation will be released when Stripe expires the checkout session.</p><Link href="/basket" className="mt-8 inline-flex rounded-full bg-[var(--chocolate)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white">Return to basket</Link></main><SiteFooter/></div>;
}
