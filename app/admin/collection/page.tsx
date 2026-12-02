import Link from "next/link";
import { redirect } from "next/navigation";
import { createCollectionSlotAction, updateCollectionSlotAction } from "@/app/admin/actions";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expirePastCollectionOrders } from "@/lib/order-expiry";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function AdminCollectionPage({ searchParams }: Props) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  await expirePastCollectionOrders();
  const params = await searchParams;
  const slots = await prisma.collectionSlot.findMany({
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    take: 100,
  });

  const errors: Record<string, string> = {
    details: "Please check the date, times and capacity and try again.",
    duplicate: "A collection slot already exists for that date and start time.",
    save: "The collection slot could not be saved. Please try again.",
    missing: "That collection slot could not be found. Refresh the page.",
    capacity: "Capacity cannot be reduced below the number of existing bookings.",
    conflict: "This slot received a booking while you were editing it. Refresh the page and try again.",
  };

  return (
    <main className="site-shell min-h-screen">
      <header className="border-b border-[var(--line)] bg-[var(--paper)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="Scrummy Cookie Co. home" className="flex flex-col leading-none"><span className="font-[var(--font-heading)] text-2xl font-bold tracking-[.07em]">SCRUMMY<span className="text-[var(--dusty-pink)]">♥</span></span><span className="brand-script text-xl">Cookie Co.</span></Link>
          <nav className="flex items-center gap-4 text-sm"><Link href="/admin">Dashboard</Link><Link href="/admin/orders">Orders</Link><Link href="/admin/products">Products</Link><span className="hidden sm:inline">{admin.email}</span></nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
        <p className="eyebrow">Store management</p>
        <h1 className="display-heading mt-3 text-5xl">Collection <span className="brand-script text-[var(--dusty-pink)]">slots.</span></h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--chocolate-soft)]">Create collection dates and time windows, set the number of orders each slot can accept, and close slots when needed. Times use the UK local clock.</p>

        {params.saved && <p role="status" className="mt-6 rounded-xl bg-[var(--cream-deep)] p-4 text-sm">Collection settings saved.</p>}
        {params.error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-900">{errors[params.error] ?? "Something went wrong."}</p>}

        <section className="mt-9 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Add a collection slot</h2>
          <form action={createCollectionSlotAction} className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs font-bold uppercase tracking-wider">Date<input required name="date" type="date" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"/></label>
            <label className="text-xs font-bold uppercase tracking-wider">From<input required name="startTime" type="time" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"/></label>
            <label className="text-xs font-bold uppercase tracking-wider">Until<input required name="endTime" type="time" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"/></label>
            <label className="text-xs font-bold uppercase tracking-wider">Order capacity<input required name="capacity" type="number" min="1" max="500" defaultValue="10" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"/></label>
            <label className="text-xs font-bold uppercase tracking-wider">Order cut-off (optional)<input name="cutoffAt" type="datetime-local" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"/></label>
            <div className="sm:col-span-2 lg:col-span-5"><button type="submit" className="rounded-full bg-[var(--chocolate)] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[var(--caramel)]">Add collection slot</button></div>
          </form>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4"><div><h2 className="font-serif text-2xl">Scheduled collection slots</h2><p className="mt-1 text-sm text-[var(--chocolate-soft)]">Up to 100 most recent and upcoming slots.</p></div><span className="eyebrow">{slots.length} slots</span></div>
          {slots.length === 0 ? <p className="mt-5 rounded-2xl bg-[var(--paper)] p-6 text-sm">No collection slots have been created yet.</p> : <div className="mt-5 space-y-3">
            {slots.map((slot) => <article key={slot.id} className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5 lg:grid-cols-[1fr_1fr_1fr] lg:items-center">
              <div><p className="font-semibold">{slot.date.toLocaleDateString("en-GB", { timeZone: "Europe/London", weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</p><p className="mt-1 text-sm text-[var(--chocolate-soft)]">{slot.startTime}–{slot.endTime} · {slot.bookedCount} of {slot.capacity} booked</p>{slot.cutoffAt && <p className="mt-1 text-xs text-[var(--chocolate-soft)]">Cut-off: {slot.cutoffAt.toLocaleString("en-GB", { timeZone: "Europe/London" })}</p>}</div>
              <div><span className={slot.isActive ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-900" : "rounded-full bg-[var(--cream-deep)] px-3 py-1 text-xs font-semibold"}>{slot.isActive ? "Active" : "Closed"}</span><p className="mt-2 text-xs text-[var(--chocolate-soft)]">{Math.max(0, slot.capacity - slot.bookedCount)} spaces remaining</p></div>
              <form action={updateCollectionSlotAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={slot.id}/>
                <label className="text-xs font-bold">Capacity<input name="capacity" type="number" min={Math.max(1, slot.bookedCount)} max="500" defaultValue={slot.capacity} required className="mt-1 block w-24 rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"/></label>
                <label className="flex items-center gap-2 pb-2 text-xs"><input name="isActive" type="checkbox" defaultChecked={slot.isActive}/> Accept bookings</label>
                <button type="submit" className="rounded-full border border-[var(--line)] px-4 py-2 text-xs font-bold hover:bg-[var(--cream-deep)]">Save</button>
              </form>
            </article>)}
          </div>}
        </section>
      </div>
    </main>
  );
}
