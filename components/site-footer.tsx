import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[var(--chocolate)] text-[var(--cream)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12 lg:py-20">
        <div>
          <Link className="font-serif text-4xl font-bold tracking-[-0.07em]" href="/">scrummy<span className="text-[var(--caramel-light)]">.</span></Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">A little bite of happiness. A fresh cookie chapter is taking shape.</p>
        </div>
        <div>
          <p className="eyebrow !text-[var(--caramel-light)]">Find your way</p>
          <div className="mt-5 flex flex-col gap-3 text-sm text-white/75">
            <Link className="hover:text-white" href="/shop">Shop cookies</Link>
            <Link className="hover:text-white" href="/#story">Our story</Link>
            <Link className="hover:text-white" href="/#ordering">Ordering information</Link>
          </div>
        </div>
        <div>
          <p className="eyebrow !text-[var(--caramel-light)]">A note from us</p>
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/65">Business contact details and social links will be added here once confirmed.</p>
        </div>
      </div>
      <div className="border-t border-white/15 px-5 py-5 text-center text-[0.65rem] tracking-wide text-white/45">
        © {new Date().getFullYear()} Scrummy Cookie Co. All rights reserved.
      </div>
    </footer>
  );
}
