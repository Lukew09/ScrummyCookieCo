import { CookiePreview } from "@/components/cookie-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const promises = [
  { number: "01", title: "Made to make you smile", copy: "A little moment of joy, one cookie at a time." },
  { number: "02", title: "Small-batch spirit", copy: "A thoughtful, feel-good approach to every bake." },
  { number: "03", title: "Your new favourite", copy: "A collection of treats with plenty of personality." },
];

export default function HomePage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-14 pt-12 sm:px-8 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-12 md:pb-20 md:pt-16 lg:px-12 lg:pt-20">
          <div className="relative z-10 py-5 md:py-12">
            <p className="eyebrow mb-6">Freshly imagined. Made for sharing.</p>
            <h1 className="display-heading max-w-xl text-[clamp(3.7rem,8vw,6.7rem)]">
              A little bite of <span className="italic text-[var(--caramel)]">happiness.</span>
            </h1>
            <p className="mt-7 max-w-md text-[0.98rem] leading-7 text-[var(--chocolate-soft)]">
              Welcome to Scrummy Cookie Co. We&apos;re bringing a little extra joy to the everyday, one delicious-looking cookie at a time.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a className="inline-flex items-center gap-5 rounded-full bg-[var(--chocolate)] px-7 py-4 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[var(--caramel)]" href="#cookies">
                Meet the cookies <span aria-hidden="true" className="text-base">↗</span>
              </a>
              <a className="text-xs font-bold text-[var(--chocolate-soft)] underline decoration-[var(--caramel-light)] underline-offset-4 hover:decoration-[var(--caramel)]" href="#story">Get to know us</a>
            </div>
            <div className="mt-12 flex items-center gap-4 border-t border-[var(--line)] pt-6">
              <div className="flex -space-x-2" aria-hidden="true">
                <span className="h-8 w-8 rounded-full border-2 border-[var(--cream)] bg-[#d7b28b]" />
                <span className="h-8 w-8 rounded-full border-2 border-[var(--cream)] bg-[#9c6748]" />
                <span className="h-8 w-8 rounded-full border-2 border-[var(--cream)] bg-[#e7c9a6]" />
              </div>
              <p className="text-[0.65rem] leading-5 text-[var(--chocolate-soft)]">
                <span className="block font-bold text-[var(--chocolate)]">Something lovely is baking</span>
                Our little cookie world is coming together.
              </p>
            </div>
          </div>
          <div className="relative min-h-[26rem] md:min-h-[39rem]">
            <div aria-label="A selection of freshly baked cookies" className="hero-photo absolute inset-0 overflow-hidden rounded-[1.7rem] md:rounded-[2rem]" role="img" />
            <div className="absolute -bottom-4 left-4 max-w-[13rem] rounded-2xl bg-[var(--paper)] p-4 shadow-xl sm:bottom-7 sm:left-7 sm:p-5">
              <span className="eyebrow !text-[0.58rem]">The good stuff</span>
              <p className="mt-2 font-serif text-xl leading-tight tracking-[-0.04em]">Little moments. Big cookie energy.</p>
            </div>
            <div className="absolute right-4 top-4 flex h-[5.4rem] w-[5.4rem] rotate-6 items-center justify-center rounded-full border border-white/70 bg-[var(--caramel)] text-center text-[0.55rem] font-bold uppercase leading-4 tracking-[0.12em] text-white shadow-lg sm:right-7 sm:top-7">
              Baked with<br />a little joy
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[var(--cream-deep)]">
          <div className="mx-auto grid max-w-7xl gap-7 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:px-12">
            {promises.map((promise) => (
              <div className="flex gap-4" key={promise.number}>
                <span className="pt-1 font-serif text-sm italic text-[var(--caramel)]">{promise.number}</span>
                <div>
                  <h2 className="font-serif text-xl tracking-[-0.03em]">{promise.title}</h2>
                  <p className="mt-1 text-xs leading-5 text-[var(--chocolate-soft)]">{promise.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28 lg:px-12" id="cookies">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow mb-4">A taste of what&apos;s to come</p>
              <h2 className="display-heading max-w-xl text-5xl sm:text-6xl">The cookie <span className="italic text-[var(--caramel)]">line-up.</span></h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[var(--chocolate-soft)]">
              We&apos;re putting the finishing touches to our first collection. These are visual previews, not products available to order yet.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            <CookiePreview number="01" title="Your first favourite" note="A placeholder for one of the signature cookies. Final flavour and details to be confirmed." imageClass="cookie-photo-one" />
            <CookiePreview number="02" title="A little extra indulgence" note="A placeholder for a more indulgent creation. Product information will be added when approved." imageClass="cookie-photo-two" />
            <CookiePreview number="03" title="Something special" note="A placeholder for a rotating or seasonal idea, subject to the final menu." imageClass="cookie-photo-three" />
          </div>
          <p className="mt-8 text-[0.65rem] leading-5 text-[var(--chocolate-soft)]">
            Product names, photographs, descriptions, prices and allergen information are draft placeholders and must be confirmed before launch.
          </p>
        </section>

        <section className="bg-[var(--chocolate)] text-[var(--cream)]" id="story">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-20 md:py-28 lg:px-12">
            <div>
              <p className="eyebrow !text-[var(--caramel-light)]">A little about us</p>
              <h2 className="display-heading mt-5 text-5xl sm:text-6xl">Good things come in <span className="italic text-[var(--caramel-light)]">cookie form.</span></h2>
            </div>
            <div className="max-w-xl">
              <p className="text-lg leading-8 text-white/85">Scrummy Cookie Co. is being built around one simple idea: make everyday moments feel that bit more special.</p>
              <p className="mt-5 text-sm leading-7 text-white/60">
                This is the start of our story. We&apos;ll add the real people, inspiration and details behind the business here once they&apos;re ready to share.
              </p>
              <span className="mt-8 inline-block border-b border-[var(--caramel-light)] pb-2 font-serif text-xl italic text-[var(--caramel-light)]">The sweetest part is yet to come.</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 md:py-24 lg:px-12" id="ordering">
          <p className="eyebrow">The next step</p>
          <h2 className="display-heading mx-auto mt-5 max-w-2xl text-5xl sm:text-6xl">Your cookie moment is <span className="italic text-[var(--caramel)]">on its way.</span></h2>
          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-[var(--chocolate-soft)]">
            Online ordering and collection details are being prepared. We&apos;ll share confirmed information here as soon as everything is ready.
          </p>
          <span className="mt-9 inline-flex rounded-full border border-[var(--line)] px-6 py-3 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[var(--chocolate-soft)]">Ordering information coming soon</span>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
