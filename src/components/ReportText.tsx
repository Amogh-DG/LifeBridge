type Props = { text: string; quotes: string[]; linked: number | null; onToggle: (i: number) => void };

// Splits the report into plain text and linked phrases. Spans, not buttons, so long phrases wrap.
export default function ReportText({ text, quotes, linked, onToggle }: Props) {
  const found = quotes.map((quote, i) => ({ quote, i, at: text.indexOf(quote) })).sort((a, b) => a.at - b.at);
  // Empty, missing or overlapping quotes (possible in a live answer) are not linked.
  const endOf = (part?: (typeof found)[number]) => (part ? part.at + part.quote.length : 0);
  const parts = found.reduce<typeof found>(
    (kept, part) => (part.quote && part.at >= endOf(kept[kept.length - 1]) ? [...kept, part] : kept),
    [],
  );
  return (
    <>
      {parts.map(({ quote, i, at }, n) => {
        const before = text.slice(endOf(parts[n - 1]), at);
        return (
          <span key={i}>
            {before}
            <span
              role="button"
              tabIndex={0}
              aria-pressed={linked === i}
              onClick={() => onToggle(i)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                onToggle(i);
              }}
              className={`cursor-pointer underline underline-offset-4 ${linked === i ? 'bg-primary-tint decoration-primary decoration-2' : 'decoration-border-control decoration-dotted'}`}
            >
              {quote}
            </span>
          </span>
        );
      })}
      {text.slice(endOf(parts[parts.length - 1]))}
    </>
  );
}
