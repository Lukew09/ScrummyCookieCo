import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteFaqAction, saveContentAction, saveFaqAction } from "./actions";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function AdminContentPage({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const [params, faqs, content] = await Promise.all([
    searchParams,
    prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.siteContent.findMany({ orderBy: { key: "asc" } }),
  ]);
  const savedText = params.saved === "faq" ? "FAQ saved." : params.saved === "content" ? "Website content saved." : params.saved === "deleted" ? "FAQ deleted." : "";
  return <main className="site-shell min-h-screen px-5 py-10 sm:px-8 lg:px-12"><div className="mx-auto max-w-6xl">
    <Link href="/admin" className="text-xs font-bold underline">← Dashboard</Link>
    <p className="eyebrow mt-8">Knowledge base</p><h1 className="display-heading mt-2 text-5xl">FAQs & content</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--chocolate-soft)]">Only published answers and content are available to the customer-facing help assistant. Keep information accurate and approved before publishing.</p>
    {savedText && <p role="status" className="mt-5 rounded-xl bg-[var(--blush-pink)] p-3 text-sm">{savedText}</p>}
    {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-900">Please check the form fields and try again. If the issue continues, check the server logs.</p>}
    <section className="mt-8 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6">
      <h2 className="font-serif text-2xl">Add an FAQ</h2>
      <form action={saveFaqAction} className="mt-5 grid gap-4">
        <label className="text-xs font-bold">Question<input name="question" required minLength={5} maxLength={240} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label>
        <label className="text-xs font-bold">Approved answer<textarea name="answer" required minLength={5} maxLength={5000} rows={5} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label>
        <div className="flex flex-wrap items-center gap-5"><label className="text-xs font-bold">Display order<input name="sortOrder" type="number" min="0" max="10000" defaultValue="0" className="ml-2 w-24 rounded-lg border p-2"/></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isPublished" defaultChecked/> Publish to customers and chatbot</label></div>
        <button className="w-fit rounded-full bg-[var(--scrummy-navy)] px-6 py-3 text-xs font-bold text-white">Add FAQ</button>
      </form>
    </section>
    <section className="mt-10"><h2 className="font-serif text-2xl">Manage FAQs</h2>
      {faqs.length === 0 ? <p className="mt-4 rounded-2xl bg-[var(--paper)] p-5 text-sm">No FAQs have been added yet.</p> : <div className="mt-4 space-y-4">{faqs.map(faq => <article key={faq.id} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
        <form action={saveFaqAction} className="grid gap-3"><input type="hidden" name="id" value={faq.id}/><label className="text-xs font-bold">Question<input name="question" defaultValue={faq.question} required maxLength={240} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label><label className="text-xs font-bold">Answer<textarea name="answer" defaultValue={faq.answer} required maxLength={5000} rows={4} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label><div className="flex flex-wrap items-center gap-5"><label className="text-xs font-bold">Display order<input name="sortOrder" type="number" min="0" max="10000" defaultValue={faq.sortOrder} className="ml-2 w-24 rounded-lg border p-2"/></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isPublished" defaultChecked={faq.isPublished}/> Published</label><button className="rounded-full bg-[var(--scrummy-navy)] px-5 py-2 text-xs font-bold text-white">Save FAQ</button></div></form>
        <form action={deleteFaqAction} className="mt-3"><input type="hidden" name="id" value={faq.id}/><button className="text-xs font-semibold text-red-700 underline">Delete FAQ</button></form>
      </article>)}</div>}
    </section>
    <section className="mt-10 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6"><h2 className="font-serif text-2xl">Additional website content</h2><p className="mt-2 text-sm text-[var(--chocolate-soft)]">Create named content entries for approved business information. Use simple text; do not add unverified legal, allergen or product claims.</p>
      <form action={saveContentAction} className="mt-5 grid gap-4"><label className="text-xs font-bold">Content key (lowercase, hyphens)<input name="key" required pattern="[a-z0-9-]+" maxLength={80} placeholder="collection-information" className="mt-2 w-full rounded-xl border p-3 text-sm"/></label><label className="text-xs font-bold">Title<input name="title" required maxLength={160} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label><label className="text-xs font-bold">Content<textarea name="body" required maxLength={12000} rows={5} className="mt-2 w-full rounded-xl border p-3 text-sm"/></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isPublished"/> Publish and include in chatbot knowledge</label><button className="w-fit rounded-full bg-[var(--scrummy-navy)] px-6 py-3 text-xs font-bold text-white">Save content</button></form>
      {content.length > 0 && <div className="mt-6 border-t border-[var(--line)] pt-5"><h3 className="font-serif text-lg">Saved content</h3><ul className="mt-3 space-y-2 text-sm">{content.map(item=><li key={item.id} className="flex flex-wrap justify-between gap-2"><span><strong>{item.title}</strong> <span className="text-xs text-[var(--chocolate-soft)]">({item.key})</span></span><span className="text-xs">{item.isPublished ? "Published" : "Draft"}</span></li>)}</ul><p className="mt-3 text-xs text-[var(--chocolate-soft)]">To edit an existing entry, save again using the same content key.</p></div>}
    </section>
    <p className="mt-8 text-xs text-[var(--chocolate-soft)]">The chatbot uses only published knowledge-base entries. If the OpenAI API key is unavailable or the answer is not supported, it directs the customer to contact the business rather than guessing.</p>
  </div></main>;
}
