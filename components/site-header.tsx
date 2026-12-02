import Link from "next/link";
import { CartIndicator } from "@/components/cart-indicator";

const navigation = [
  { label: "Shop cookies", href: "/shop" },
  { label: "Our story", href: "/#story" },
  { label: "Ordering", href: "/#ordering" },
];

function BrandWordmark() {
  return (
    <span className="flex flex-col items-center leading-none">
      <span className="font-[var(--font-heading)] text-[1.65rem] font-bold tracking-[.08em] text-[var(--scrummy-navy)] sm:text-[1.85rem]">
        SCRUMMY<span className="brand-heart ml-1">♥</span>
      </span>
      <span className="brand-script mt-[-1px] text-[1.35rem] leading-[.85] text-[var(--scrummy-navy)]">Cookie Co.</span>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-[var(--line)] bg-[var(--vanilla-cream)]">
      <div className="gingham-surface flex items-center justify-center py-1.5 text-[.62rem] font-semibold tracking-[.18em] text-[var(--scrummy-navy)]">
        FRESHLY BAKED, ALWAYS SCRUMMY <span className="brand-heart ml-2">♥</span>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:gap-5 sm:px-8 lg:px-12">
        <Link aria-label="Scrummy Cookie Co. home" className="shrink-0" href="/"><BrandWordmark /></Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => <Link className="font-[var(--font-heading)] text-[.9rem] font-medium tracking-wide text-[var(--scrummy-navy)] transition-colors hover:text-[var(--dusty-pink)]" href={item.href} key={item.label}>{item.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <CartIndicator />
          <Link className="hidden rounded-full bg-[var(--scrummy-navy)] px-5 py-2.5 font-[var(--font-heading)] text-[.78rem] font-semibold tracking-wide text-white transition-colors hover:bg-[var(--dusty-pink)] hover:text-[var(--scrummy-navy)] sm:inline-flex" href="/shop">Explore cookies <span className="ml-2">↗</span></Link>
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex items-center justify-center gap-7 border-t border-[var(--line)] bg-white/50 px-4 py-3 md:hidden">
        {navigation.map((item) => <Link className="font-[var(--font-heading)] text-[.82rem] font-medium text-[var(--scrummy-navy)]" href={item.href} key={item.label}>{item.label}</Link>)}
      </nav>
    </header>
  );
}
