import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";
export default async function FaqPage() {
  const [faqs, content] = await Promise.all([
    prisma.faq.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.siteContent.findMany({ where: { isPublished: true }, orderBy: { key: "asc" } }),
  ]);
  return <div className="site-shell"><SiteHeader/><main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 md:py-24">
    <p className="eyebrow">Here to help</p><h1 className="display-heading mt-3 text-5xl sm:text-6xl">Frequently asked <span className="brand-script text-[var(--dusty-pink)]">questions.</span></h1>
    <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--chocolate-soft)]">Find answers to common questions about Scrummy Cookie Co. Information is shown here once it has been confirmed by the business.</p>
    {faqs.length === 0 && content.length === 0 ? <p className="mt-10 rounded-2xl bg-[var(--paper)] p-6 text-sm">Our FAQs are being prepared. Please contact the business if you need help.</p> : <div className="mt-10 space-y-4">
      {faqs.map(faq=><details key={faq.id} className="brand-card group p-5 sm:p-6"><summary className="cursor-pointer list-none pr-8 font-[var(--font-heading)] text-lg font-semibold marker:hidden">{faq.question}<span aria-hidden="true" className="float-right text-[var(--dusty-pink)]">+</span></summary><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[var(--chocolate-soft)]">{faq.answer}</p></details>)}
      {content.map(item=><section key={item.id} className="brand-card p-5 sm:p-6"><h2 className="font-[var(--font-heading)] text-lg font-semibold">{item.title}</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--chocolate-soft)]">{item.body}</p></section>)}
    </div>}
    <div className="mt-12 rounded-3xl bg-[var(--blush-pink)] p-7"><h2 className="font-[var(--font-heading)] text-2xl font-semibold">Still have a question?</h2><p className="mt-2 text-sm leading-6">Our help assistant can answer questions using the information published by the business. If it cannot confirm something, it will say so.</p><Link href="/shop" className="mt-5 inline-flex rounded-full bg-[var(--scrummy-navy)] px-6 py-3 text-xs font-bold text-white">Explore the cookies</Link></div>
  </main><SiteFooter/></div>;
}
