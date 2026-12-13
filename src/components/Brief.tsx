import { motion } from 'framer-motion';
import { Ban, CircleAlert, CircleHelp, Copy, Languages, Share2, Sparkles, X } from 'lucide-react';
import { useState, type ReactNode, type Ref } from 'react';
import { asReceived, htmlLang, originalKey, type Localized, type Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { dur, easeOut } from '../lib/motion';
import { contactLines, contactsFor, reportModel, toWhatsApp } from '../lib/report';
import { btnSecondary } from '../lib/styles';
import { useShare } from '../lib/useShare';
import { Badge, LangTag, SourceChip, UrgencyPill } from './Badges';
import ReportText from './ReportText';
import Toast from './Toast';

type Props = {
  scenario: Scenario;
  linked: number | null;
  setLinked: (i: number | null) => void;
  ticks: Record<string, boolean>;
  onTick: (key: string, value: boolean) => void;
  headingId: string;
  headingRef?: Ref<HTMLHeadingElement>;
  extraAction?: ReactNode;
  below?: ReactNode;
  holding?: boolean;
  bodyKey?: string;
  fadeIn?: boolean;
  card?: (i: number) => object;
};

// One brief for prepared samples and live answers alike.
export default function Brief({ scenario, linked, setLinked, ticks, onTick, headingId, headingRef, extraAction, below, holding, bodyKey, fadeIn, card = () => ({}) }: Props) {
  const { t, lang } = useLang();
  const { status, copy, share } = useShare();
  const [showGloss, setShowGloss] = useState(true);
  const a = scenario.analysis;
  const l = (x: Localized) => x[lang];
  // Live text is in the reporter's language, which may differ from the interface.
  const own = scenario.live ? htmlLang(scenario.lang) : undefined;
  const shownContacts = contactsFor(scenario);
  const original = originalKey(scenario.lang);
  const gloss = scenario.live ? null : original === 'hi' ? 'en' : original === 'mixed' ? lang : lang === 'hi' ? 'hi' : null;
  const toggleLink = (i: number) => setLinked(linked === i ? null : i);
  const sectionTitle = 'text-base font-bold';
  const steps = (group: 'next5Minutes' | 'nextHour', title: string) => (
    <div>
      <h5 className="text-sm font-bold text-text-muted">{title}</h5>
      <ul lang={own}>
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

  return (
    <>
          <p className="flex flex-wrap items-center gap-2 bg-surface-muted px-4 py-3 text-sm md:px-6">
            <Sparkles size={20} aria-hidden="true" />
            <strong>{t.demo.aiBanner}</strong>
            {!scenario.live && <span className="text-text-muted">· {t.demo.sampleOutput}</span>}
          </p>

          <div className="flex flex-col gap-4 border-b border-border p-4 md:flex-row md:items-start md:justify-between md:px-6">
            <div className="min-w-0 flex-1">
              <h3 id={headingId} ref={headingRef} tabIndex={-1} className="font-display text-lg font-bold">
                <span lang={own}>{l(scenario.title)}</span>
              </h3>
              <p className="mt-2 flex flex-wrap items-center gap-2">
                <UrgencyPill level={a.urgency} />
              </p>
              <p className="mt-2 text-xs text-text-muted">
                {t.demo.incident}: {l(a.incidentType)} · {t.demo.confidence}: {t.demo.confidenceLevel[a.confidence]}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 md:max-w-[320px] md:justify-end">
              {extraAction}
              <button type="button" className={btnSecondary} onClick={() => share(l(scenario.title), toWhatsApp(reportModel(scenario, t, lang, new Date())))}>
                <Share2 size={20} aria-hidden="true" />
                {t.demo.share}
              </button>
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
          <motion.div
            key={bodyKey}
            initial={fadeIn ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: dur.base, ease: easeOut }}
            className={`flex flex-col gap-6 p-4 md:px-6 ${holding ? 'invisible' : ''}`}
          >
            <motion.section {...card(0)}>
              <p className="text-sm" lang={own}>{l(a.summary)}</p>
              {asReceived(scenario.input.content, scenario.lang) && (
              <figure className="mt-3 border-l-[3px] border-border-control pl-3">
                <figcaption className="flex flex-wrap items-center gap-2 text-xs font-bold text-text-muted">
                  {t.demo.reportReceived}
                  <SourceChip source={scenario.input.type} />
                  <LangTag lang={scenario.lang} />
                </figcaption>
                <blockquote className="mt-1 text-sm" lang={htmlLang(scenario.lang)}>
                  <ReportText text={asReceived(scenario.input.content, scenario.lang)} quotes={a.reported.map((f) => asReceived(f.quote, scenario.lang))} linked={linked} onToggle={toggleLink} />
                </blockquote>
                {gloss && (
                  <>
                    {showGloss && (
                      <div id="report-gloss" className="mt-3">
                        <p className="text-xs font-bold text-text-muted">{t.demo.translation}</p>
                        <p className="mt-1 text-sm text-text-muted" lang={gloss}>
                          <ReportText text={scenario.input.content[gloss]} quotes={a.reported.map((f) => f.quote[gloss])} linked={linked} onToggle={toggleLink} />
                        </p>
                      </div>
                    )}
                    <button type="button" aria-expanded={showGloss} aria-controls="report-gloss" onClick={() => setShowGloss(!showGloss)} className={`${btnSecondary} mt-2`}>
                      <Languages size={20} aria-hidden="true" />
                      {showGloss ? t.demo.hideTranslation : t.demo.showTranslation}
                    </button>
                  </>
                )}
              </figure>
              )}
            </motion.section>

            <motion.section {...card(1)}>
              <h4 className={sectionTitle}>{t.demo.observed}</h4>
              {a.noMedia ? (
                <p className="mt-2 text-sm text-text-muted">{t.demo.noMedia}</p>
              ) : a.observed.length === 0 ? (
                <p className="mt-2 text-sm text-text-muted">{t.demo.nothingObserved}</p>
              ) : (
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm" lang={own}>
                  {a.observed.map((f) => (
                    <li key={f.text.en}>
                      {l(f.text)} <SourceChip source={f.source} />
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>

            <motion.section {...card(2)}>
              <h4 className={sectionTitle}>{t.demo.reported}</h4>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
                {a.reported.map((f, i) => (
                  <li key={i}>
                    <span lang={own}>{l(f.text)}</span>{' '}
                    <SourceChip source={f.source} pressed={linked === i} onToggle={f.quote.en ? () => toggleLink(i) : undefined} label={`${t.demo.showSource}: ${l(f.text)}`} />
                  </li>
                ))}
              </ul>
            </motion.section>

            {a.unverifiedClaims.length > 0 && (
              <motion.section {...card(3)}>
                <h4 className={sectionTitle}>{t.demo.unverified}</h4>
                <div className="mt-2 flex gap-2 rounded-sm bg-surface-muted p-3 text-sm">
                  <CircleHelp size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <ul className="space-y-1" lang={own}>
                    {a.unverifiedClaims.map((c) => (
                      <li key={c.en}>{l(c)}</li>
                    ))}
                  </ul>
                </div>
              </motion.section>
            )}

            <motion.section {...card(4)}>
              <h4 className={sectionTitle}>{t.demo.missing}</h4>
              <div className="mt-2 flex gap-2 rounded-sm border-2 border-medium bg-medium-tint p-3 text-sm text-medium-ink">
                <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                <ul className="space-y-1" lang={own}>
                  {a.missingInfo.map((m) => (
                    <li key={m.en}>{l(m)}</li>
                  ))}
                </ul>
              </div>
            </motion.section>

            <motion.div {...card(4)} className="grid gap-3 md:grid-cols-3">
              {(
                [
                  [t.demo.risks, a.risks],
                  [t.demo.peopleAtRisk, a.peopleAtRisk],
                  [t.demo.locationClues, a.locationClues],
                ] as const
              ).map(([title, items]) => (
                <section key={title} className="rounded-sm border border-border p-3">
                  <h4 className="text-sm font-bold">{title}</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm" lang={own}>
                    {items.map((x) => (
                      <li key={x.en}>{l(x)}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </motion.div>

            <motion.section {...card(4)}>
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
              <div className="mt-2 flex flex-col gap-3">
                {steps('next5Minutes', t.demo.next5Minutes)}
                {steps('nextHour', t.demo.nextHour)}
              </div>
            </motion.section>

            <motion.section {...card(4)} className="rounded-sm border border-l-4 border-border border-l-caution bg-surface p-4">
              <h4 className={`${sectionTitle} flex items-center gap-2 text-caution`}>
                <Ban size={20} aria-hidden="true" />
                {t.demo.doNot}
              </h4>
              <ul className="mt-2 space-y-2 text-sm" lang={own}>
                {a.actions.doNot.map((d) => (
                  <li key={d.en} className="flex gap-2">
                    <X size={20} className="mt-0.5 shrink-0 text-caution" aria-hidden="true" />
                    {l(d)}
                  </li>
                ))}
              </ul>
            </motion.section>

            <motion.section {...card(4)}>
              <h4 className={sectionTitle}>{t.demo.contacts}</h4>
              {shownContacts.length === 0 ? (
                <p className="mt-2 text-sm text-text-muted">{t.demo.noContacts}</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {shownContacts.map((c) => (
                    <li key={c.phone} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border border-border p-3 text-sm">
                      <a href={`tel:${c.phone}`} className="inline-flex min-h-12 items-center font-bold text-primary underline">
                        {t.demo.call} {c.phone}
                      </a>
                      {c.verified && c.lastVerified ? (
                        <Badge>{t.demo.verified}</Badge>
                      ) : (
                        <Badge icon={CircleAlert} className="bg-medium-tint text-medium-ink">
                          {t.demo.verifyBeforeUse}
                        </Badge>
                      )}
                      <span className="w-full text-xs text-text-muted">
                        {c.sourceUrl === 'TODO' ? t.demo.sourceMissing : <a href={c.sourceUrl} className="underline">{t.demo.source}</a>}
                        {' · '}
                        {c.lastVerified ? `${t.demo.lastVerified}: ${c.lastVerified}` : t.demo.notVerifiedYet}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>
          </motion.div>
      <Toast message={status} />
    </>
  );
}
