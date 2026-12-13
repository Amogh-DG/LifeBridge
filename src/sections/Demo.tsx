import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Ban, Check, CircleAlert, CircleHelp, Copy, Languages, Play, Share2, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Badge, LangTag, SourceChip, UrgencyPill, sourceIcon } from '../components/Badges';
import ReportText from '../components/ReportText';
import Section from '../components/Section';
import Toast from '../components/Toast';
import { asReceived, htmlLang, originalKey, scenarios, type Localized } from '../data/scenarios';
import { useLang } from '../i18n';
import { STAGE_MS, STAGGER, dur, easeOut, fadeUp } from '../lib/motion';
import { contactLines, contactsFor, reportModel, toWhatsApp } from '../lib/report';
import { btnSecondary } from '../lib/styles';
import { useShare } from '../lib/useShare';

export default function Demo({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  // Ticks per scenario, keyed "group-index". Memory only: lost on reload.
  const [checked, setChecked] = useState<Record<string, Record<string, boolean>>>({});
  const { status, setStatus, copy, share } = useShare();
  const [linked, setLinked] = useState<number | null>(null);
  const [showGloss, setShowGloss] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const moved = useRef(false);

  const scenario = scenarios.find((s) => s.id === selectedId)!;
  const a = scenario.analysis;
  const ticks = checked[scenario.id] ?? {};
  const l = (x: Localized) => x[lang];
  const shownContacts = contactsFor(scenario);
  const reduce = useReducedMotion();
  const critical = a.urgency === 'critical';
  // Replay: stage 0 to 3 while running, 4 when done, null if never replayed.
  const [stage, setStage] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const running = stage !== null && stage < t.demo.stages.length;
  // Critical briefs are never held back.
  const holding = running && !critical;
  const replayed = run > 0 && !critical;
  const card = (i: number) => ({ ...fadeUp(Math.min(i, 4) * STAGGER, reduce), ...(replayed ? {} : { initial: false as const }) });
  const replay = () => {
    if (running) return;
    setRun(run + 1);
    setLinked(null);
    setStage(reduce ? t.demo.stages.length : 0);
  };
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStage(stage + 1), STAGE_MS);
    return () => clearTimeout(id);
  }, [running, stage]);
  const original = originalKey(scenario.lang);
  const gloss = original === 'hi' ? 'en' : original === 'mixed' ? lang : lang === 'hi' ? 'hi' : null;
  const toggleLink = (i: number) => setLinked(linked === i ? null : i);
  const back = () => {
    moved.current = true;
    setOpen(false);
  };

  // Scoped to focus inside the demo, never global single-key shortcuts.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (linked !== null) setLinked(null);
      else if (open) back();
      return;
    }
    const row = scenarios.findIndex((s) => rows.current[s.id] === e.target);
    const step = e.key === 'ArrowDown' || e.key.toLowerCase() === 'j' ? 1 : e.key === 'ArrowUp' || e.key.toLowerCase() === 'k' ? -1 : 0;
    if (row < 0 || !step) return;
    e.preventDefault();
    rows.current[scenarios[(row + step + scenarios.length) % scenarios.length].id]?.focus();
  };

  useEffect(() => {
    if (!moved.current) return;
    if (open) heading.current?.focus();
    else rows.current[selectedId]?.focus();
  }, [open, selectedId]);

  const select = (id: string) => {
    onSelect(id);
    setStatus('');
    setLinked(null);
    setStage(null);
    setRun(0);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      moved.current = true;
      setOpen(true);
    }
  };

  const sectionTitle = 'text-base font-bold';
  const steps = (group: 'next5Minutes' | 'nextHour', title: string) => (
    <div>
      <h5 className="text-sm font-bold text-text-muted">{title}</h5>
      <ul>
        {a.actions[group].map((step, i) => {
          const key = `${group}-${i}`;
          return (
            <li key={key}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-6 shrink-0 cursor-pointer accent-primary"
                  checked={!!ticks[key]}
                  onChange={(e) => setChecked({ ...checked, [scenario.id]: { ...ticks, [key]: e.target.checked } })}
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
    <Section id="demo" instant {...t.sections.demo} aside={<Badge>{t.sampleData}</Badge>}>
      <div onKeyDown={onKeyDown}>
      <div className="overflow-clip rounded-lg border border-border bg-surface shadow-1 lg:grid lg:grid-cols-[340px_1fr]">
        <div className={`border-border lg:sticky lg:top-0 lg:block lg:self-start lg:border-r ${open ? 'hidden' : moved.current ? 'slide-back' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
            <h3 className="font-display text-lg font-bold">{t.demo.inboxTitle}</h3>
          </div>
          <p className="hidden border-b border-border px-4 py-2 text-xs text-text-muted lg:block">{t.demo.keyHint}</p>
          <ul>
            {scenarios.map((s) => {
              const current = s.id === selectedId;
              const Icon = sourceIcon[s.input.type];
              return (
                <li key={s.id} className="border-b border-border">
                  <button
                    ref={(el) => {
                      rows.current[s.id] = el;
                    }}
                    type="button"
                    aria-current={current}
                    onClick={() => select(s.id)}
                    className={`flex w-full cursor-pointer gap-3 border-l-[3px] p-4 text-left ${current ? 'border-primary bg-surface-muted' : 'border-transparent hover:bg-surface-muted'}`}
                  >
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-sm border ${current && linked !== null ? 'border-2 border-primary bg-primary-tint text-primary' : 'border-border bg-surface text-text-muted'}`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold">{l(s.title)}</span>
                      <span className="mt-1 line-clamp-2 text-xs leading-6 text-text-muted" lang={htmlLang(s.lang)}>
                        {asReceived(s.excerpt, s.lang)}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-2">
                        <UrgencyPill level={s.analysis.urgency} />
                        <LangTag lang={s.lang} />
                        <span className="text-xs text-text-muted">{t.demo.sampleRow}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <article aria-labelledby="brief-title" className={`min-w-0 lg:block ${!open ? 'hidden' : critical ? '' : 'slide-forward'}`}>
          {open && (
            <div className="border-b border-border p-4 lg:hidden">
              <button
                type="button"
                className={btnSecondary}
                onClick={back}
              >
                <ArrowLeft size={20} aria-hidden="true" />
                {t.demo.back}
              </button>
            </div>
          )}
          <p className="flex flex-wrap items-center gap-2 bg-surface-muted px-4 py-3 text-sm md:px-6">
            <Sparkles size={20} aria-hidden="true" />
            <strong>{t.demo.aiBanner}</strong>
            <span className="text-text-muted">· {t.demo.sampleOutput}</span>
          </p>

          <div className="flex flex-col gap-4 border-b border-border p-4 md:flex-row md:items-start md:justify-between md:px-6">
            <div className="min-w-0 flex-1">
              <h3 id="brief-title" ref={heading} tabIndex={-1} className="font-display text-lg font-bold">
                {l(scenario.title)}
              </h3>
              <p className="mt-2 flex flex-wrap items-center gap-2">
                <UrgencyPill level={a.urgency} />
              </p>
              <p className="mt-2 text-xs text-text-muted">
                {t.demo.incident}: {l(a.incidentType)} · {t.demo.confidence}: {t.demo.confidenceLevel[a.confidence]}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 md:max-w-[320px] md:justify-end">
              <button type="button" className={btnSecondary} onClick={replay} aria-disabled={running}>
                <Play size={20} aria-hidden="true" />
                {t.demo.replay}
              </button>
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

          {stage !== null && (
            <div className="border-b border-border px-4 py-3 md:px-6">
              <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {t.demo.stages.map((name, i) => (
                  <li key={name} className={`flex items-center gap-1.5 ${i <= stage ? 'font-bold text-text' : 'text-text-muted'}`}>
                    {i < stage ? <Check size={16} className="text-primary" aria-hidden="true" /> : <span aria-hidden="true" className={`size-4 rounded-full border-2 ${i === stage ? 'border-primary' : 'border-border-control'}`} />}
                    {name}
                  </li>
                ))}
              </ol>
              <p className="mt-1 text-xs text-text-muted">{t.demo.replayNote}</p>
            </div>
          )}
          {/* Announced at once; it never waits for an animation. */}
          <p role="status" className="sr-only">
            {stage === null ? '' : running ? t.demo.stages[stage] : t.demo.replayDone}
          </p>

          {/* Held back with visibility, so the page keeps its height during a replay. */}
          <motion.div
            key={`${scenario.id}-${run}-${holding}`}
            initial={critical || replayed ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: dur.base, ease: easeOut }}
            className={`flex flex-col gap-6 p-4 md:px-6 ${holding ? 'invisible' : ''}`}
          >
            <motion.section {...card(0)}>
              <p className="text-sm">{l(a.summary)}</p>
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
            </motion.section>

            <motion.section {...card(1)}>
              <h4 className={sectionTitle}>{t.demo.observed}</h4>
              {a.noMedia ? (
                <p className="mt-2 text-sm text-text-muted">{t.demo.noMedia}</p>
              ) : (
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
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
                  <li key={f.text.en}>
                    {l(f.text)}{' '}
                    <SourceChip source={f.source} pressed={linked === i} onToggle={() => toggleLink(i)} label={`${t.demo.showSource}: ${l(f.text)}`} />
                  </li>
                ))}
              </ul>
            </motion.section>

            {a.unverifiedClaims.length > 0 && (
              <motion.section {...card(3)}>
                <h4 className={sectionTitle}>{t.demo.unverified}</h4>
                <div className="mt-2 flex gap-2 rounded-sm bg-surface-muted p-3 text-sm">
                  <CircleHelp size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <ul className="space-y-1">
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
                <ul className="space-y-1">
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
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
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
              <ul className="mt-2 space-y-2 text-sm">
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
        </article>
      </div>
      </div>
      <Toast message={status} />
    </Section>
  );
}
