import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const [products, orders, pending, recent] = await Promise.all([
    prisma.product.count({ where: { isArchived: false } }), prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.order.findMany({ take: 6, orderBy: { createdAt: "desc" } }),
  ]);
  return <main className="site-shell min-h-screen"><header className="border-b border-[var(--line)] bg-[var(--paper)]"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
    <Link href="/" aria-label="Scrummy Cookie Co. home" className="flex flex-col leading-none"><span className="font-[var(--font-heading)] text-2xl font-bold tracking-[.07em]">SCRUMMY<span className="text-[var(--dusty-pink)]">♥</span></span><span className="brand-script text-xl">Cookie Co.</span></Link>
    <div className="flex items-center gap-4"><span className="hidden text-sm sm:inline">{admin.email}</span><form action={logoutAction}><button className="text-xs font-bold underline" type="submit">Sign out</button></form></div>
  </div></header><div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
    <p className="eyebrow">Store management</p><h1 className="display-heading mt-3 text-5xl">Good to see you.</h1><p className="mt-3 text-sm text-[var(--chocolate-soft)]">Your Scrummy Cookie Co. admin overview.</p>
    <div className="mt-9 grid gap-4 sm:grid-cols-3">{[["Products",products],["Orders",orders],["Awaiting review",pending]].map(([label,value])=><div className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-6" key={label}><p className="eyebrow">{label}</p><p className="mt-3 font-serif text-4xl">{value}</p></div>)}</div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <Link href="/admin/products" className="rounded-2xl bg-[var(--chocolate)] p-7 text-white"><span className="eyebrow !text-[var(--caramel-light)]">Catalogue</span><h2 className="mt-2 font-serif text-3xl">Manage products ↗</h2><p className="mt-2 text-sm text-white/75">Edit descriptions, prices, ingredients and deal eligibility.</p></Link>
      <Link href="/admin/orders" className="rounded-2xl bg-[var(--cream-deep)] p-7"><span className="eyebrow">Customer activity</span><h2 className="mt-2 font-serif text-3xl">Manage orders ↗</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Review orders, payments and email delivery.</p></Link>
    </div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <Link href="/admin/deals" className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-7"><span className="eyebrow">Promotions</span><h2 className="mt-2 font-serif text-3xl">Manage cookie deals ↗</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Set multi-buy quantities and discounts, and choose which cookies are eligible.</p></Link>
      <Link href="/admin/order-settings" className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-7"><span className="eyebrow">Order capacity</span><h2 className="mt-2 font-serif text-3xl">Large order settings ↗</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Choose when customers are shown the additional preparation-time notice.</p></Link>\n      <Link href="/admin/collection" className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-7"><span className="eyebrow">Fulfilment</span><h2 className="mt-2 font-serif text-3xl">Manage collection slots ↗</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Set collection dates, time windows, order cut-offs and capacity.</p></Link>
    </div>
    <div className="mt-4"><Link href="/admin/content" className="block rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-7"><span className="eyebrow">Customer support</span><h2 className="mt-2 font-serif text-3xl">Manage FAQs & content ↗</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Publish approved answers and business information used by the help assistant.</p></Link></div>
    <section className="mt-10"><h2 className="font-serif text-2xl">Recent orders</h2>{recent.length===0?<p className="mt-4 rounded-2xl bg-[var(--paper)] p-6 text-sm">No orders yet.</p>:<div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--line)]"><table className="w-full text-left text-sm"><thead className="bg-[var(--cream-deep)] text-xs"><tr><th className="p-4">Reference</th><th className="p-4">Customer</th><th className="p-4">Date</th><th className="p-4">Status</th></tr></thead><tbody>{recent.map(o=><tr className="border-t border-[var(--line)]" key={o.id}><td className="p-4 font-semibold">{o.orderNumber}</td><td className="p-4">{o.customerName}</td><td className="p-4">{o.createdAt.toLocaleDateString("en-GB")}</td><td className="p-4">{o.status.replaceAll("_"," ").toLowerCase()}</td></tr>)}</tbody></table></div>}</section>
  </div></main>;
}
