import { useState, type ReactNode } from 'react';

// Visual label for icon-only buttons. The button carries the aria-label, so this is hidden from screen readers.
export default function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className="group relative inline-flex"
      onKeyDown={(e) => e.key === 'Escape' && setDismissed(true)}
      onBlur={() => setDismissed(false)}
      onPointerLeave={() => setDismissed(false)}
    >
      {children}
      {!dismissed && (
        <span
          aria-hidden="true"
          className="absolute right-0 top-full z-10 hidden whitespace-nowrap rounded-sm border border-border-control bg-surface px-2 py-1 text-xs text-text shadow-2 md:group-hover:block md:group-has-[:focus-visible]:block"
        >
          {label}
        </span>
      )}
    </span>
  );
}
