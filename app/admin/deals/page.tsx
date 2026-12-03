import { redirect } from "next/navigation";
import { deleteDealTierAction, saveDealTierAction } from "@/app/admin/deals/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };
export const dynamic = "force-dynamic";

function dealDescription(tier: { discountType: string; discountPercent: number; discountAmountPence: number; roundingIncrementPence: number }) {
  if (tier.discountType === "FIXED_AMOUNT") return `£${(tier.discountAmountPence / 100).toFixed(2)} off each bundle`;
  if (tier.discountType === "ROUND_DOWN") return `Round each bundle down to the nearest £${(tier.roundingIncrementPence / 100).toFixed(2)}`;
  return `${tier.discountPercent}% off each bundle`;
}

function DealFields({ tier, prefix }: { tier?: { discountType: string; discountPercent: number; discountAmountPence: number; roundingIncrementPence: number }; prefix: string }) {
  return <>
    <div><label className="eyebrow mb-2 block" htmlFor={`${prefix}-type`}>Discount method</label><select id={`${prefix}-type`} name="discountType" defaultValue={tier?.discountType ?? "PERCENTAGE"} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm"><option value="PERCENTAGE">Percentage off</option><option value="FIXED_AMOUNT">Fixed £ amount off</option><option value="ROUND_DOWN">Round bundle price down</option></select></div>
    <div><label className="eyebrow mb-2 block" htmlFor={`${prefix}-percent`}>Percentage (%)</label><input id={`${prefix}-percent`} name="discountPercent" type="number" min="1" max="90" defaultValue={tier?.discountPercent || 5} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /><p className="mt-1 text-xs text-[var(--chocolate-soft)]">Used for percentage deals.</p></div>
    <div><label className="eyebrow mb-2 block" htmlFor={`${prefix}-amount`}>Fixed amount (£)</label><input id={`${prefix}-amount`} name="discountAmountPounds" type="number" min="0.01" max="1000" step="0.01" defaultValue={tier?.discountAmountPence ? (tier.discountAmountPence / 100).toFixed(2) : "1.00"} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /><p className="mt-1 text-xs text-[var(--chocolate-soft)]">Deducted once per qualifying bundle.</p></div>
    <div><label className="eyebrow mb-2 block" htmlFor={`${prefix}-rounding`}>Round down to nearest (£)</label><input id={`${prefix}-rounding`} name="roundingIncrementPounds" type="number" min="0.01" max="10000" step="0.01" defaultValue={(tier?.roundingIncrementPence ?? 100) / 100} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /><p className="mt-1 text-xs text-[var(--chocolate-soft)]">For example, 1.00 or 10.00.</p></div>
  </>;
}

export default async function AdminDealsPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const [{ saved, error }, tiers] = await Promise.all([
    searchParams,
    prisma.dealTier.findMany({ orderBy: { minQuantity: "desc" } }),
  ]);
  return <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12"><div className="mx-auto max-w-5xl">
    <a href="/admin" className="text-xs font-bold underline">← Dashboard</a>
    <p className="eyebrow mt-8">Promotions</p><h1 className="display-heading mt-2 text-5xl">Cookie deals</h1>
    <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--chocolate-soft)]">Create quantity-based offers that automatically combine eligible cookies across flavours. Choose a percentage saving, a fixed cash amount off each bundle, or round each bundle price down to a chosen amount.</p>
    {saved === "1" && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-900">Deal saved successfully.</p>}
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-900">{error === "duplicate" ? "A deal already exists for that cookie quantity." : error === "details" ? "Please check the quantity and discount values." : "The deal could not be saved. Please try again."}</p>}
    <section className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6">
      <h2 className="font-serif text-2xl">Add a deal tier</h2>
      <form action={saveDealTierAction} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div><label className="eyebrow mb-2 block" htmlFor="new-min-quantity">Cookie quantity</label><input id="new-min-quantity" name="minQuantity" type="number" min="2" max="100" required placeholder="4" className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
        <DealFields prefix="new" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked /> Active immediately</label>
        <button className="rounded-full bg-[var(--scrummy-navy)] px-5 py-3 text-xs font-bold text-white sm:col-span-2">Add deal</button>
      </form>
    </section>
    <section className="mt-10"><h2 className="font-serif text-2xl">Existing deal tiers</h2>
      {tiers.length === 0 ? <p className="mt-4 rounded-2xl bg-[var(--paper)] p-6 text-sm">No deals configured yet. Add your first offer above.</p> :
        <div className="mt-4 space-y-3">{tiers.map((tier) => <article key={tier.id} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
          <p className="mb-4 text-sm font-semibold">{tier.minQuantity} cookies · {dealDescription(tier)}</p>
          <form action={saveDealTierAction} className="grid items-end gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={tier.id} />
            <div><label className="eyebrow mb-2 block" htmlFor={`quantity-${tier.id}`}>Cookie quantity</label><input id={`quantity-${tier.id}`} name="minQuantity" type="number" min="2" max="100" required defaultValue={tier.minQuantity} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm" /></div>
            <DealFields prefix={tier.id} tier={tier} />
            <label className="flex items-center gap-2 pb-3 text-sm"><input type="checkbox" name="isActive" defaultChecked={tier.isActive} /> Active</label>
            <button className="rounded-full bg-[var(--scrummy-navy)] px-5 py-3 text-xs font-bold text-white">Save</button>
          </form>
          <form action={deleteDealTierAction} className="mt-3 text-right"><input type="hidden" name="id" value={tier.id} /><button className="text-xs font-semibold text-red-700 underline">Delete deal</button></form>
        </article>)}</div>}
    </section>
    <aside className="mt-8 rounded-2xl bg-[var(--cream-deep)] p-5 text-sm leading-6"><strong>How deals are calculated</strong><p className="mt-2">Each qualifying bundle is calculated separately. For example, a 4-cookie bundle costing £11.00 with round down set to £1.00 becomes £10.00. A fixed £1.50 deal deducts £1.50 from each qualifying bundle. The largest quantity tier is applied first, followed by smaller tiers for remaining cookies. Excluded products do not count towards quantities or receive discounts.</p></aside>
  </div></main>;
}
