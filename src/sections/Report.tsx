import { Copy, FileCode, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Badge, UrgencyPill } from '../components/Badges';
import Section from '../components/Section';
import Toast from '../components/Toast';
import { scenarios } from '../data/scenarios';
import { useLang } from '../i18n';
import { reportModel, toMarkdown, toWhatsApp } from '../lib/report';
import { btnSecondary } from '../lib/styles';
import { useShare } from '../lib/useShare';

export default function Report({ selectedId }: { selectedId: string }) {
  const { t, lang } = useLang();
  const { status, copy } = useShare();
  const sample = scenarios.find((s) => s.id === selectedId)!;
  // Device clock. Taken again on every copy and print, so a shared report never carries an old time.
  const [at, setAt] = useState(() => new Date());
  const report = reportModel(sample, t, lang, at);
  const fresh = () => {
    const now = new Date();
    setAt(now);
    return reportModel(sample, t, lang, now);
  };
  useEffect(() => {
    // Also covers Ctrl+P. flushSync puts the new time on the page before it is printed.
    const stamp = () => flushSync(() => setAt(new Date()));
    addEventListener('beforeprint', stamp);
    return () => removeEventListener('beforeprint', stamp);
  }, []);
  useEffect(() => setAt(new Date()), [selectedId]);
  return (
    <Section id="report" instant title={t.sections.report.title} lead={t.sections.report.lead}>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap print:hidden">
        <button type="button" className={btnSecondary} onClick={() => copy(toWhatsApp(fresh()))}>
          <Copy size={20} aria-hidden="true" />
          {t.report.copyWhatsApp}
        </button>
        <button type="button" className={btnSecondary} onClick={() => copy(toMarkdown(fresh()))}>
          <FileCode size={20} aria-hidden="true" />
          {t.report.copyMarkdown}
        </button>
        <button type="button" className={btnSecondary} onClick={() => window.print()}>
          <Printer size={20} aria-hidden="true" />
          {t.report.print}
        </button>
      </div>
      <article className="rounded-lg border border-border bg-surface p-4 shadow-1 md:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <h3 className="font-display text-lg font-bold">{report.title}</h3>
            <p className="mt-1 text-xs text-text-muted">{report.meta[0]}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UrgencyPill level={sample.analysis.urgency} />
            <Badge>{t.sampleData}</Badge>
          </div>
        </div>
        <div className="mt-4 gap-8 md:columns-2">
          {report.sections.map((s) => (
            <section key={s.heading} className="mb-4 break-inside-avoid">
              <h4 className="text-sm font-bold">{s.heading}</h4>
              <ul className={`mt-1 space-y-1 text-sm ${s.items.length > 1 ? 'list-disc pl-5' : ''}`}>
                {s.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="border-t border-border pt-3 text-xs font-bold">{report.footer}</p>
      </article>
      <Toast message={status} />
    </Section>
  );
}
