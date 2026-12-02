import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function CheckoutSuccessPage() {
  return <div className="site-shell"><SiteHeader/><main className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8"><p className="eyebrow">Payment submitted</p><h1 className="display-heading mt-4 text-5xl">Thank you.</h1><p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[var(--chocolate-soft)]">Your payment is being confirmed securely. We will email you once Stripe has confirmed the payment. Please do not treat this page alone as proof that an order has been paid.</p><Link href="/shop" className="mt-8 inline-flex rounded-full bg-[var(--chocolate)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white">Back to the shop</Link></main><SiteFooter/></div>;
}
