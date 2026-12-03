"use client";

import { FormEvent, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
export function SupportChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: "Hello! I can help with questions using Scrummy Cookie Co.'s published information. I won't guess if something hasn't been confirmed." }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || loading || question.length > 1000) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/support-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-8) }) });
      const data = await response.json() as { answer?: string; error?: string };
      if (!response.ok || !data.answer) throw new Error(data.error || "The assistant is unavailable right now.");
      setMessages(current => [...current, { role: "assistant", content: data.answer! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again later.");
    } finally { setLoading(false); }
  }
  return <div className="fixed bottom-5 right-5 z-50">
    {open && <section aria-label="Scrummy customer support chat" className="mb-3 flex h-[min(70vh,560px)] max-h-[560px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--paper)] shadow-2xl">
      <header className="flex items-center justify-between bg-[var(--scrummy-navy)] p-4 text-white"><div><p className="font-[var(--font-heading)] text-lg font-semibold">Scrummy help</p><p className="text-[.68rem] text-white/75">Answers from approved business information</p></div><button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full px-3 py-1 text-xl">×</button></header>
      <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">{messages.map((message,index)=><div key={index} className={message.role==="user"?"ml-8 rounded-2xl rounded-br-sm bg-[var(--scrummy-navy)] p-3 text-sm text-white":"mr-5 rounded-2xl rounded-bl-sm bg-[var(--blush-pink)] p-3 text-sm leading-6 text-[var(--scrummy-navy)]"}>{message.content}</div>)}{loading&&<p className="text-xs text-[var(--chocolate-soft)]">Checking the published information…</p>}{error&&<p role="alert" className="text-xs text-red-700">{error}</p>}</div>
      <form onSubmit={send} className="border-t border-[var(--line)] p-3"><label htmlFor="support-question" className="sr-only">Your question</label><div className="flex gap-2"><input id="support-question" value={input} onChange={event=>setInput(event.target.value)} maxLength={1000} placeholder="Ask us a question…" className="min-w-0 flex-1 rounded-full border p-3 text-sm" disabled={loading}/><button disabled={loading||!input.trim()} className="rounded-full bg-[var(--scrummy-navy)] px-4 text-xs font-bold text-white">Send</button></div><p className="mt-2 text-[.62rem] leading-4 text-[var(--chocolate-soft)]">Please do not share payment details or sensitive personal information. Messages are sent to our AI provider to generate a reply. Never rely on chat for allergen or medical advice; contact the business to confirm safety-critical details.</p></form>
    </section>}
    <button onClick={()=>setOpen(value=>!value)} aria-expanded={open} aria-label={open?"Close customer support":"Open customer support"} className="ml-auto flex items-center gap-2 rounded-full bg-[var(--scrummy-navy)] px-5 py-4 text-xs font-bold text-white shadow-xl hover:bg-[var(--dusty-pink)] hover:text-[var(--scrummy-navy)]"><span aria-hidden="true">♡</span> {open?"Close chat":"Need a hand?"}</button>
  </div>;
}
