const WORDS = ['Buy', 'Sell', 'Trade', 'Finance available', 'Part-exchange welcome', 'Rated 5 stars on Google'];

/** A slow, decorative strip of the brand promise. Hidden from screen readers, pauses on hover. */
export function Ticker() {
  const row = [...WORDS, ...WORDS];
  return (
    <div aria-hidden="true" className="ticker carbon relative overflow-hidden border-y border-white/10 py-4">
      <div className="ticker-track flex w-max items-center gap-8 whitespace-nowrap">
        {[...row, ...row].map((word, i) => (
          <span key={i} className="flex items-center gap-8 font-display text-lg font-extrabold uppercase tracking-wide text-white/85 sm:text-2xl">
            {word}
            <span className="h-3 w-6 -skew-x-[18deg] bg-primary shadow-glow" />
          </span>
        ))}
      </div>
    </div>
  );
}
