import { Copy, FileCode, Printer, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { UrgencyPill } from '../components/Badges';
import CallScript from '../components/CallScript';
import Section from '../components/Section';
import Toast from '../components/Toast';
import { htmlLang, type Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { reportModel, toMarkdown, toWhatsApp } from '../lib/report';
import { btnSecondary } from '../lib/styles';
import { useShare } from '../lib/useShare';

export default function Report({ scenario }: { scenario: Scenario }) {
  const { t, lang } = useLang();
  const { status, copy, share } = useShare();
  const [hide, setHide] = useState({ location: false, names: false });
  // Live text is in the reporter's language, which may differ from the interface.
  const own = scenario.live ? htmlLang(scenario.lang) : undefined;
  // Device clock. Taken again on every copy and print, so a shared report never carries an old time.
  const [at, setAt] = useState(() => new Date());
  const report = reportModel(scenario, t, lang, at, hide);
  const fresh = () => {
    const now = new Date();
    setAt(now);
    return reportModel(scenario, t, lang, now, hide);
  };
  useEffect(() => {
    // Also covers Ctrl+P. flushSync puts the new time on the page before it is printed.
    const stamp = () => flushSync(() => setAt(new Date()));
    addEventListener('beforeprint', stamp);
    return () => removeEventListener('beforeprint', stamp);
  }, []);
  return (
    <Section id="report" instant title={t.sections.report.title} lead={t.sections.report.lead}>
      <fieldset className="mb-4 print:hidden">
        <legend className="text-sm font-bold">{t.report.privacy}</legend>
        <div className="flex flex-col sm:flex-row sm:gap-6">
          {(
            [
              ['location', t.report.hideLocation],
              ['names', t.report.hideNames],
            ] as const
          ).map(([name, label]) => (
            <label key={name} className="flex min-h-12 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-6 shrink-0 cursor-pointer accent-primary"
                checked={hide[name]}
                onChange={(e) => setHide({ ...hide, [name]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>
        <p className="text-xs text-text-muted">{t.report.privacyNote}</p>
      </fieldset>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap print:hidden">
        <button
          type="button"
          className={btnSecondary}
          onClick={() => {
            const r = fresh();
            share(r.title, toWhatsApp(r));
          }}
        >
          <Share2 size={20} aria-hidden="true" />
          {t.demo.share}
        </button>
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
      <article className="wrap-anywhere rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6 print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <h3 className="font-display text-lg font-bold" lang={own}>
              {report.title}
            </h3>
            <p className="mt-1 text-xs text-text-muted">{report.meta[0]}</p>
            {report.meta[2] && <p className="mt-1 text-xs font-bold">{report.meta[2]}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UrgencyPill level={scenario.analysis.urgency} />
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
      <CallScript scenario={scenario} />
      <Toast message={status} />
    </Section>
  );
}
