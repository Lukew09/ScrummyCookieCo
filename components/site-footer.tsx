import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[var(--scrummy-navy)] text-[var(--vanilla-cream)]">
      <div className="absolute inset-x-0 top-0 h-2 gingham-surface opacity-90" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12 lg:py-20">
        <div>
          <Link className="inline-flex flex-col leading-none" href="/">
            <span className="font-[var(--font-heading)] text-4xl font-bold tracking-[.07em]">SCRUMMY<span className="text-[var(--dusty-pink)]">♥</span></span>
            <span className="brand-script mt-1 text-3xl">Cookie Co.</span>
          </Link>
          <p className="brand-script mt-5 text-3xl text-[var(--dusty-pink)]">Freshly Baked, Always Scrummy.</p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/70">A little bite of happiness, baked with love.</p>
        </div>
        <div>
          <p className="font-[var(--font-heading)] text-sm font-bold uppercase tracking-[.16em] text-[var(--dusty-pink)]">Find your way</p>
          <div className="mt-5 flex flex-col gap-3 text-sm text-white/80">
            <Link className="hover:text-[var(--dusty-pink)]" href="/shop">Shop cookies</Link>
            <Link className="hover:text-[var(--dusty-pink)]" href="/#story">Our story</Link>
            <Link className="hover:text-[var(--dusty-pink)]" href="/#ordering">Ordering information</Link>
          </div>
        </div>
        <div>
          <p className="font-[var(--font-heading)] text-sm font-bold uppercase tracking-[.16em] text-[var(--dusty-pink)]">A note from us</p>
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/70">Business contact details and social links will be added here once confirmed.</p>
          <p aria-hidden="true" className="mt-5 text-2xl tracking-[.4em] text-[var(--dusty-pink)]">♥ · ♥ · ♥</p>
        </div>
      </div>
      <div className="border-t border-white/15 px-5 py-5 text-center text-[.68rem] tracking-wide text-white/55">
        © {new Date().getFullYear()} Scrummy Cookie Co. All rights reserved.
      </div>
    </footer>
  );
}
