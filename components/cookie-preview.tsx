type CookiePreviewProps = {
  number: string;
  title: string;
  note: string;
  imageClass: string;
};

export function CookiePreview({ number, title, note, imageClass }: CookiePreviewProps) {
  return (
    <article className="lift-on-hover group">
      <div className="relative aspect-[4/4.6] overflow-hidden rounded-[1.35rem]">
        <div aria-label="Cookie photography placeholder" className={`photo-placeholder h-full w-full transition-transform duration-500 group-hover:scale-[1.04] ${imageClass}`} role="img" />
        <span className="absolute left-4 top-4 rounded-full bg-[var(--paper)]/90 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[var(--chocolate)]">Preview {number}</span>
      </div>
      <div className="flex items-start justify-between gap-4 pt-5">
        <div>
          <h3 className="font-serif text-2xl tracking-[-0.04em]">{title}</h3>
          <p className="mt-2 max-w-[15rem] text-xs leading-5 text-[var(--chocolate-soft)]">{note}</p>
        </div>
        <span aria-hidden="true" className="pt-1 text-xl text-[var(--caramel)]">↗</span>
      </div>
    </article>
  );
}
