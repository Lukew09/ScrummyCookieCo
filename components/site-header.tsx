import Link from "next/link";
import { CartIndicator } from "@/components/cart-indicator";

const navigation = [
  { label: "Shop cookies", href: "/shop" },
  { label: "Our story", href: "/#story" },
  { label: "Ordering", href: "/#ordering" },
];

function PrimaryLogo() {
  return (
    <svg aria-hidden="true" className="h-[86px] w-[86px] shrink-0 sm:h-[104px] sm:w-[104px]" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="scrummy-logo-top" d="M 31 108 A 79 79 0 0 1 189 108" />
        <path id="scrummy-logo-bottom" d="M 35 133 A 77 77 0 0 0 185 133" />
      </defs>
      <circle cx="110" cy="110" r="104" fill="#FFF9F2" stroke="#C58B55" strokeWidth="3" />
      <circle cx="110" cy="110" r="96" stroke="#C58B55" strokeWidth="1.5" />
      <text fill="#20245C" fontFamily="Fredoka, sans-serif" fontSize="23" fontWeight="700" letterSpacing="3.2">
        <textPath href="#scrummy-logo-top" startOffset="50%" textAnchor="middle">SCRUMMY</textPath>
      </text>
      <path d="M110 55 C103 44 86 51 91 64 C94 72 110 81 110 81 C110 81 126 72 129 64 C134 51 117 44 110 55Z" fill="#D98F96" />
      <path d="M110 82 C96 77 82 87 78 103 C73 123 89 145 109 150 C131 155 151 137 150 116 C149 97 133 82 110 82Z" fill="#C58B55" stroke="#6B4936" strokeWidth="3" />
      <path d="M105 83 C105 76 111 73 117 76 C122 79 119 84 114 87" fill="#6B4936" />
      <g fill="#6B4936">
        <ellipse cx="95" cy="101" rx="5" ry="7" transform="rotate(-24 95 101)" />
        <ellipse cx="122" cy="98" rx="5" ry="7" transform="rotate(25 122 98)" />
        <ellipse cx="108" cy="119" rx="6" ry="8" transform="rotate(-12 108 119)" />
        <ellipse cx="135" cy="123" rx="4" ry="6" transform="rotate(20 135 123)" />
        <ellipse cx="89" cy="130" rx="4" ry="5" />
        <ellipse cx="125" cy="140" rx="4" ry="5" />
      </g>
      <g fill="#E8CFAE">
        <circle cx="145" cy="91" r="3" /><circle cx="157" cy="107" r="2.5" /><circle cx="68" cy="119" r="2.5" />
      </g>
      <text x="110" y="177" fill="#20245C" fontFamily="Caveat, cursive" fontSize="28" fontWeight="600" textAnchor="middle">Cookie Co.</text>
      <text fill="#20245C" fontFamily="Poppins, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="1.5">
        <textPath href="#scrummy-logo-bottom" startOffset="50%" textAnchor="middle">FRESHLY BAKED, ALWAYS SCRUMMY</textPath>
      </text>
    </svg>
  );
}

function SecondaryWordmark() {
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
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 sm:gap-5 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-4 sm:gap-7">
          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex lg:gap-9">
            {navigation.map((item) => <Link className="font-[var(--font-heading)] text-[.9rem] font-medium tracking-wide text-[var(--scrummy-navy)] transition-colors hover:text-[var(--dusty-pink)]" href={item.href} key={item.label}>{item.label}</Link>)}
          </nav>
          <div className="md:hidden"><CartIndicator /></div>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden md:block"><CartIndicator /></div>
          <Link aria-label="Scrummy Cookie Co. home" className="group flex shrink-0 items-center justify-center rounded-full transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--dusty-pink)]" href="/">
            <span className="sr-only">Scrummy Cookie Co. home</span>
            <PrimaryLogo />
          </Link>
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex items-center justify-center gap-7 border-t border-[var(--line)] bg-white/50 px-4 py-2.5 md:hidden">
        {navigation.map((item) => <Link className="font-[var(--font-heading)] text-[.82rem] font-medium text-[var(--scrummy-navy)]" href={item.href} key={item.label}>{item.label}</Link>)}
      </nav>
    </header>
  );
}
