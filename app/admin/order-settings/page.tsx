import Link from "next/link";
import { redirect } from "next/navigation";
import { saveLargeOrderThresholdAction } from "@/app/admin/order-settings/actions";
import { getAdmin } from "@/lib/auth";
import { getLargeOrderThreshold } from "@/lib/order-settings";

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };
export const dynamic = "force-dynamic";

export default async function AdminOrderSettingsPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const [{ saved, error }, threshold] = await Promise.all([searchParams, getLargeOrderThreshold()]);
  return <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12">
    <div className="mx-auto max-w-3xl">
      <Link href="/admin" className="text-xs font-bold underline">← Dashboard</Link>
      <p className="eyebrow mt-8">Order management</p>
      <h1 className="display-heading mt-2 text-5xl">Order settings</h1>
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Large order notice</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--chocolate-soft)]">Choose the total number of cookies in a customer&apos;s basket that should trigger a message explaining that larger orders may need additional preparation time and that the owner may contact the customer to agree a collection date.</p>
        {saved === "1" && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-900">Your large order threshold has been saved.</p>}
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-900">Enter a whole number between 1 and 1,000.</p>}
        <form action={saveLargeOrderThresholdAction} className="mt-6">
          <label htmlFor="threshold" className="eyebrow mb-2 block">Trigger notice at (cookies)</label>
          <input id="threshold" name="threshold" type="number" min="1" max="1000" step="1" required defaultValue={threshold} className="w-full rounded-xl border border-[var(--line)] p-3 text-sm sm:max-w-xs" />
          <p className="mt-2 text-xs text-[var(--chocolate-soft)]">Current setting: {threshold} cookies. Default when not configured: 24 cookies.</p>
          <button type="submit" className="contrast-button mt-5 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider">Save setting</button>
        </form>
      </section>
    </div>
  </main>;
}
