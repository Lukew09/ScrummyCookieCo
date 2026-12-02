import Link from "next/link";

const navigation = [
  { label: "The cookies", href: "#cookies" },
  { label: "Our story", href: "#story" },
  { label: "Ordering", href: "#ordering" },
];

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-[var(--line)] bg-[var(--cream)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8 lg:px-12">
        <Link aria-label="Scrummy Cookie Co. home" className="group flex shrink-0 flex-col leading-none" href="/">
          <span className="font-serif text-[1.65rem] font-bold tracking-[-0.075em] text-[var(--chocolate)]">
            scrummy<span className="text-[var(--caramel)]">.</span>
          </span>
          <span className="mt-1 text-[0.52rem] font-bold uppercase tracking-[0.31em] text-[var(--chocolate-soft)]">Cookie Co.</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => (
            <a className="text-[0.77rem] font-semibold tracking-wide text-[var(--chocolate-soft)] transition-colors hover:text-[var(--caramel)]" href={item.href} key={item.label}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="rounded-full border border-[var(--chocolate)] px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-[var(--chocolate)] hover:text-[var(--paper)]" href="#cookies">
          Explore cookies <span aria-hidden="true">↗</span>
        </a>
      </div>
      <nav aria-label="Mobile navigation" className="flex items-center justify-center gap-7 border-t border-[var(--line)] px-4 py-3 md:hidden">
        {navigation.map((item) => (
          <a className="text-[0.68rem] font-semibold text-[var(--chocolate-soft)]" href={item.href} key={item.label}>{item.label}</a>
        ))}
      </nav>
    </header>
  );
}
