type Props = { text: string; quotes: string[]; linked: number | null; onToggle: (i: number) => void };

// Splits the report into plain text and linked phrases. Spans, not buttons, so long phrases wrap.
export default function ReportText({ text, quotes, linked, onToggle }: Props) {
  const parts = quotes.map((quote, i) => ({ quote, i, at: text.indexOf(quote) })).sort((a, b) => a.at - b.at);
  let end = 0;
  return (
    <>
      {parts.map(({ quote, i, at }) => {
        const before = text.slice(end, at);
        end = at + quote.length;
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
      {text.slice(end)}
    </>
  );
}
