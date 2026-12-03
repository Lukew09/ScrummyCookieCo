import { redirect } from "next/navigation";
import { deleteDealTierAction, saveDealTierAction } from "@/app/admin/deals/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };
export const dynamic = "force-dynamic";

export default async function AdminDealsPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const [{ saved, error }, tiers] = await Promise.all([
    searchParams,
    prisma.dealTier.findMany({ orderBy: { minQuantity: "desc" } }),
  ]);
  return <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12"><div className="mx-auto max-w-5xl">
    <a href="/admin" className="text-xs font-bold underline">← Dashboard</a>
    <p className="eyebrow mt-8">Promotions</p><h1 className="display-heading mt-2 text-5xl">Cookie deals</h1>
    <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--chocolate-soft)]">Create quantity-based offers that automatically combine eligible cookies across flavours. The largest qualifying bundle is applied first, followed by smaller qualifying bundles for any remaining eligible cookies.</p>
    {saved === "1" && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-900">Deal saved successfully.</p>}
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-900">{error === "duplicate" ? "A deal already exists for that cookie quantity." : error === "details" ? "Please check the quantity and discount values." : "The deal could not be saved. Please try again."}</p>}
    <section className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6">
      <h2 className="font-serif text-2xl">Add a deal tier</h2>
      <form action={saveDealTierAction} className="mt-5 grid gap-4 sm:grid-cols-3">
        <div><label className="eyebrow mb-2 block" htmlFor="new-min-quantity">Cookie quantity</label><input id="new-min-quantity" name="minQuantity" type="number" min="2" max="100" required placeholder="4" className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
        <div><label className="eyebrow mb-2 block" htmlFor="new-discount">Discount (%)</label><input id="new-discount" name="discountPercent" type="number" min="1" max="90" required placeholder="5" className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked /> Active immediately</label>
        <button className="rounded-full bg-[var(--scrummy-navy)] px-5 py-3 text-xs font-bold text-white sm:col-span-3">Add deal</button>
      </form>
    </section>
    <section className="mt-10"><h2 className="font-serif text-2xl">Existing deal tiers</h2>
      {tiers.length === 0 ? <p className="mt-4 rounded-2xl bg-[var(--paper)] p-6 text-sm">No deals configured yet. Add your first offer above.</p> :
        <div className="mt-4 space-y-3">{tiers.map((tier) => <article key={tier.id} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
          <form action={saveDealTierAction} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
            <input type="hidden" name="id" value={tier.id} />
            <div><label className="eyebrow mb-2 block" htmlFor={`quantity-${tier.id}`}>Cookie quantity</label><input id={`quantity-${tier.id}`} name="minQuantity" type="number" min="2" max="100" required defaultValue={tier.minQuantity} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
            <div><label className="eyebrow mb-2 block" htmlFor={`discount-${tier.id}`}>Discount (%)</label><input id={`discount-${tier.id}`} name="discountPercent" type="number" min="1" max="90" required defaultValue={tier.discountPercent} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
            <label className="flex items-center gap-2 pb-3 text-sm"><input type="checkbox" name="isActive" defaultChecked={tier.isActive} /> Active</label>
            <button className="rounded-full bg-[var(--scrummy-navy)] px-5 py-3 text-xs font-bold text-white">Save</button>
          </form>
          <form action={deleteDealTierAction} className="mt-3 text-right"><input type="hidden" name="id" value={tier.id} /><button className="text-xs font-semibold text-red-700 underline">Delete deal</button></form>
        </article>)}</div>}
    </section>
    <aside className="mt-8 rounded-2xl bg-[var(--cream-deep)] p-5 text-sm leading-6"><strong>How deals are calculated</strong><p className="mt-2">For example, with a 4-cookie deal at 5% and a 6-cookie deal at 10%, a basket with 10 eligible cookies receives 10% off the first 6 and 5% off the remaining 4. Excluded products do not count towards either quantity. If a deal contains different prices, the higher-priced eligible cookies receive the higher bundle discount first.</p></aside>
  </div></main>;
}
