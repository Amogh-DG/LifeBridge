import { m } from 'framer-motion';
import { Ban, CircleAlert, CircleHelp, Copy, Share2, Sparkles, X } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { htmlLang, type Localized, type Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { dur, easeOut } from '../lib/motion';
import { contactLines, contactsFor } from '../lib/report';
import { btnSecondary } from '../lib/styles';
import { useShare } from '../lib/useShare';
import { SourceChip, UrgencyPill } from './Badges';
import ContactList from './ContactList';
import ReportReceived from './ReportReceived';
import Toast from './Toast';

type Props = {
  scenario: Scenario;
  linked: number | null;
  setLinked: (i: number | null) => void;
  ticks: Record<string, boolean>;
  onTick: (key: string, value: boolean) => void;
  headingId: string;
  // Makes this result the one the report shows.
  onShare: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
  extraAction?: ReactNode;
  below?: ReactNode;
  holding?: boolean;
  bodyKey?: string;
  fadeIn?: boolean;
  card?: (i: number) => object;
};

// One brief for prepared samples and live answers alike.
export default function Brief({
  scenario,
  linked,
  setLinked,
  ticks,
  onTick,
  headingId,
  onShare,
  headingRef,
  extraAction,
  below,
  holding,
  bodyKey,
  fadeIn,
  card = () => ({}),
}: Props) {
  const { t, lang } = useLang();
  const { status, copy } = useShare();
  const a = scenario.analysis;
  const l = (x: Localized) => x[lang];
  // Live text is in the reporter's language, which may differ from the interface.
  const own = scenario.live ? htmlLang(scenario.lang) : undefined;
  const shownContacts = contactsFor(scenario);
  const toggleLink = (i: number) => setLinked(linked === i ? null : i);
  const sectionTitle = 'text-base font-bold';
  const steps = (group: 'next5Minutes' | 'nextHour', title: string) => (
    <div>
      <h5 className="text-sm font-bold text-text-muted">{title}</h5>
      <ul className="mt-1 space-y-2" lang={own}>
        {a.actions[group].map((step, i) => {
          const key = `${group}-${i}`;
          return (
            <li key={key}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-6 shrink-0 cursor-pointer accent-primary"
                  checked={!!ticks[key]}
                  onChange={(e) => onTick(key, e.target.checked)}
                />
                {l(step)}
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const observed = () => {
    if (a.noMedia || a.observed.length === 0) {
      return <p className="mt-2 text-sm text-text-muted">{a.noMedia ? t.demo.noMedia : t.demo.nothingObserved}</p>;
    }
    return (
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sm" lang={own}>
        {a.observed.map((f, i) => (
          <li key={i}>
            {l(f.text)} <SourceChip source={f.source} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <p className="flex flex-wrap items-center gap-2 bg-surface-muted px-4 py-3 text-sm md:px-6">
        <Sparkles size={20} aria-hidden="true" />
        <strong>{scenario.offline ? t.offline.label : t.demo.aiBanner}</strong>
      </p>

      <div className="flex flex-col gap-4 border-b border-border p-4 md:px-6">
        <div className="min-w-0">
          <h3 id={headingId} ref={headingRef} tabIndex={-1} className="font-display text-lg font-bold">
            <span lang={own}>{l(scenario.title)}</span>
          </h3>
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <UrgencyPill level={a.urgency} />
          </p>
          {a.ruleWords && (
            <p className="mt-2 text-sm font-medium">
              {t.offline.raised} {t.urgency[a.urgency]} ({a.ruleWords.join(', ')})
            </p>
          )}
          <p className="mt-2 text-xs text-text-muted">
            {t.demo.incident}: {l(a.incidentType)} · {t.demo.confidence}: {t.demo.confidenceLevel[a.confidence]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {extraAction}
          {/* Sharing happens at the report, where the privacy options are. */}
          <a href="#report" onClick={onShare} className={btnSecondary}>
            <Share2 size={20} aria-hidden="true" />
            {t.demo.share}
          </a>
          {shownContacts.length > 0 && (
            <button type="button" className={btnSecondary} onClick={() => copy(contactLines(scenario, t).join('\n'))}>
              <Copy size={20} aria-hidden="true" />
              {t.demo.copyContacts}
            </button>
          )}
        </div>
      </div>

      {below}

      {/* Held back with visibility, so the page keeps its height during a replay. */}
      <m.div
        key={bodyKey}
        initial={fadeIn ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: dur.base, ease: easeOut }}
        className={`flex flex-col gap-6 p-4 md:px-6 ${holding ? 'invisible' : ''}`}
      >
        <m.section {...card(0)}>
          <p className="text-sm" lang={own}>
            {l(a.summary)}
          </p>
          <ReportReceived scenario={scenario} linked={linked} onToggle={toggleLink} />
        </m.section>

        <m.section {...card(1)}>
          <h4 className={sectionTitle}>{t.demo.observed}</h4>
          {observed()}
        </m.section>

        <m.section {...card(2)}>
          <h4 className={sectionTitle}>{t.demo.reported}</h4>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
            {a.reported.map((f, i) => (
              <li key={i}>
                <span lang={own}>{l(f.text)}</span>{' '}
                <SourceChip
                  source={f.source}
                  pressed={linked === i}
                  onToggle={f.quote.en ? () => toggleLink(i) : undefined}
                  label={`${t.demo.showSource}: ${l(f.text)}`}
                />
              </li>
            ))}
          </ul>
        </m.section>

        {!!a.conflicts?.length && (
          <m.section
            {...card(3)}
            className="rounded-sm border-2 border-medium bg-medium-tint p-3 text-sm text-medium-ink"
          >
            <h4 className="font-bold">{t.demo.conflicts}</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5" lang={own}>
              {a.conflicts.map((c, i) => (
                <li key={i}>{l(c)}</li>
              ))}
            </ul>
          </m.section>
        )}

        {a.unverifiedClaims.length > 0 && (
          <m.section {...card(3)}>
            <h4 className={sectionTitle}>{t.demo.unverified}</h4>
            <div className="mt-2 flex gap-2 rounded-sm bg-surface-muted p-3 text-sm">
              <CircleHelp size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <ul className="space-y-1" lang={own}>
                {a.unverifiedClaims.map((c, i) => (
                  <li key={i}>{l(c)}</li>
                ))}
              </ul>
            </div>
          </m.section>
        )}

        <m.section {...card(4)}>
          <h4 className={sectionTitle}>{t.demo.missing}</h4>
          <div className="mt-2 flex gap-2 rounded-sm border-2 border-medium bg-medium-tint p-3 text-sm text-medium-ink">
            <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
            <ul className="space-y-1" lang={own}>
              {a.missingInfo.map((m, i) => (
                <li key={i}>{l(m)}</li>
              ))}
            </ul>
          </div>
        </m.section>

        <m.div {...card(4)} className="grid gap-4 border-y border-border py-4 empty:hidden md:grid-cols-3">
          {(
            [
              [t.demo.risks, a.risks],
              [t.demo.peopleAtRisk, a.peopleAtRisk],
              [t.demo.locationClues, a.locationClues],
            ] as const
          )
            .filter(([, items]) => items.length > 0)
            .map(([title, items]) => (
              <section key={title}>
                <h4 className="text-sm font-bold">{title}</h4>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm" lang={own}>
                  {items.map((x, i) => (
                    <li key={i}>{l(x)}</li>
                  ))}
                </ul>
              </section>
            ))}
        </m.div>

        <m.section {...card(4)}>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h4 className={sectionTitle}>{t.demo.nextSteps}</h4>
            <span className="text-xs text-text-muted">{t.demo.notSaved}</span>
          </div>
          {a.firstAid && (
            <p className="mt-2 flex gap-2 text-sm font-medium">
              <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              {t.demo.firstAidNote}
            </p>
          )}
          <div className="mt-2 grid gap-4 md:grid-cols-2 md:items-start md:gap-6">
            {steps('next5Minutes', t.demo.next5Minutes)}
            {steps('nextHour', t.demo.nextHour)}
          </div>
        </m.section>

        <m.section {...card(4)} className="rounded-sm border border-l-4 border-border border-l-caution bg-surface p-4">
          <h4 className={`${sectionTitle} flex items-center gap-2 text-caution`}>
            <Ban size={20} aria-hidden="true" />
            {t.demo.doNot}
          </h4>
          <ul className="mt-2 space-y-2 text-sm" lang={own}>
            {a.actions.doNot.map((d, i) => (
              <li key={i} className="flex gap-2">
                <X size={20} className="mt-0.5 shrink-0 text-caution" aria-hidden="true" />
                {l(d)}
              </li>
            ))}
          </ul>
        </m.section>

        <m.section {...card(4)}>
          <h4 className={sectionTitle}>{t.demo.contacts}</h4>
          <ContactList contacts={shownContacts} />
        </m.section>
      </m.div>
      <Toast message={status} />
    </>
  );
}
