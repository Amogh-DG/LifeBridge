import { CircleAlert, Image, Info, MessageSquare, Mic, Siren, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ReportLang, Source, Urgency } from '../data/scenarios';
import { useLang } from '../i18n';

const pill = 'inline-flex min-h-7 items-center gap-1.5 rounded-full px-3 text-sm font-medium';

export function Badge({
  icon: Icon,
  children,
  className = 'bg-surface-muted text-text',
}: {
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`${pill} ${className}`}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </span>
  );
}

const urgencyStyle: Record<Urgency, { icon: LucideIcon; className: string }> = {
  critical: { icon: Siren, className: 'border-critical bg-critical-tint text-critical-ink' },
  high: { icon: TriangleAlert, className: 'border-high bg-high-tint text-high-ink' },
  medium: { icon: CircleAlert, className: 'border-medium bg-medium-tint text-medium-ink' },
  low: { icon: Info, className: 'border-low bg-low-tint text-low-ink' },
};

export function UrgencyPill({ level }: { level: Urgency }) {
  const { t } = useLang();
  const { icon: Icon, className } = urgencyStyle[level];
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 rounded-sm border-2 px-2 text-sm font-bold ${className}`}
    >
      <Icon size={16} aria-hidden="true" />
      {t.urgency[level]}
    </span>
  );
}

export const sourceIcon: Record<Source, LucideIcon> = { text: MessageSquare, voice: Mic, screenshot: Image };

// With onToggle the chip is a button that links its fact to the report text.
export function SourceChip({
  source,
  pressed,
  onToggle,
  label,
}: {
  source: Source;
  pressed?: boolean;
  onToggle?: () => void;
  label?: string;
}) {
  const { t } = useLang();
  const Icon = sourceIcon[source];
  const chip = `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${pressed ? 'bg-primary-tint text-primary underline decoration-2 underline-offset-4' : 'bg-surface-muted text-text-muted'}`;
  const body = (
    <>
      <Icon size={16} aria-hidden="true" />
      {t.source[source]}
    </>
  );
  if (!onToggle) return <span className={`${chip} align-middle`}>{body}</span>;
  return (
    <button
      type="button"
      aria-pressed={!!pressed}

      onClick={onToggle}
      className="inline-flex min-h-11 min-w-11 cursor-pointer items-center align-middle"
    >
      <span className={`${chip} grow border border-border-control`}>{body}</span>
      {/* Added after the visible word, so the spoken name starts with what is on screen. */}
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function LangTag({ lang }: { lang: ReportLang }) {
  const { t } = useLang();
  return (
    <span className="inline-flex items-center rounded-sm border border-border-control bg-surface px-1.5 text-xs font-bold text-text">
      <span aria-hidden="true">{t.reportLang[lang].short}</span>
      <span className="sr-only">{t.reportLang[lang].name}</span>
    </span>
  );
}
