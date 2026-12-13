import { useReducedMotion } from 'framer-motion';
import { Check, Play, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { LangTag, UrgencyPill, sourceIcon } from '../components/Badges';
import Brief from '../components/Brief';
import Section from '../components/Section';
import { asReceived, htmlLang, scenarioById, scenarios, type Localized, type Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { STAGE_MS, STAGGER, fadeUp } from '../lib/motion';
import { btnSecondary } from '../lib/styles';
import LiveMode from './LiveMode';

type Props = { selectedId: string; onSelect: (id: string) => void; onLive: (result: Scenario | null) => void };

export default function Demo({ selectedId, onSelect, onLive }: Props) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  // Ticks per scenario, keyed "group-index". Memory only: lost on reload.
  const [checked, setChecked] = useState<Record<string, Record<string, boolean>>>({});
  const [linked, setLinked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});

  const scenario = scenarioById(selectedId);
  const a = scenario.analysis;
  const l = (x: Localized) => x[lang];
  const reduce = useReducedMotion();
  const critical = a.urgency === 'critical';
  // Replay: stage 0 to 3 while running, 4 when done, null if never replayed.
  const [stage, setStage] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const running = stage !== null && stage < t.demo.stages.length;
  // Critical briefs are never held back.
  const holding = running && !critical;
  const replayed = run > 0 && !critical;
  const card = (i: number) => ({
    ...fadeUp(Math.min(i, 4) * STAGGER, reduce),
    ...(replayed ? {} : { initial: false as const }),
  });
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
  // The card that opened the brief gets focus back.
  const close = () => {
    setLinked(null);
    setOpen(false);
    rows.current[selectedId]?.focus();
  };

  const stageDot = (i: number, at: number) => {
    if (i < at) return <Check size={16} className="text-primary" aria-hidden="true" />;
    return (
      <span
        aria-hidden="true"
        className={`size-4 rounded-full border-2 ${i === at ? 'border-primary' : 'border-border-control'}`}
      />
    );
  };
  let announced = '';
  if (stage !== null) announced = running ? t.demo.stages[stage] : t.demo.replayDone;

  // Scoped to focus inside the demo, never global single-key shortcuts.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (linked !== null) setLinked(null);
      else if (open) close();
      return;
    }
    const row = scenarios.findIndex((s) => rows.current[s.id] === e.target);
    const step = { arrowdown: 1, j: 1, arrowup: -1, k: -1 }[e.key.toLowerCase()];
    if (row < 0 || !step) return;
    e.preventDefault();
    rows.current[scenarios[(row + step + scenarios.length) % scenarios.length].id]?.focus();
  };

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open, selectedId]);

  const select = (id: string) => {
    if (open && id === selectedId) return close();
    onSelect(id);
    setLinked(null);
    setStage(null);
    setRun(0);
    setOpen(true);
  };

  return (
    <Section id="demo" instant page {...t.sections.demo}>
      <LiveMode onResult={onLive} />
      <div onKeyDown={onKeyDown}>
        <h3 className="mt-6 font-display text-lg font-bold">{t.demo.inboxTitle}</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {scenarios.map((s) => {
            const current = open && s.id === selectedId;
            const Icon = sourceIcon[s.input.type];
            return (
              <li key={s.id} className="flex">
                <button
                  ref={(el) => {
                    rows.current[s.id] = el;
                  }}
                  type="button"
                  aria-expanded={current}
                  aria-controls={current ? 'sample-brief' : undefined}
                  onClick={() => select(s.id)}
                  className={`flex w-full cursor-pointer flex-col items-start gap-2 rounded-lg border p-4 text-left shadow-1 ${current ? 'border-primary bg-surface-muted' : 'border-border bg-surface hover:bg-surface-muted'}`}
                >
                  <span className="flex items-start gap-3">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-sm border ${current && linked !== null ? 'border-2 border-primary bg-primary-tint text-primary' : 'border-border bg-surface text-text-muted'}`}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 text-sm font-bold">{l(s.title)}</span>
                  </span>
                  <span className="line-clamp-2 text-xs leading-6 text-text-muted" lang={htmlLang(s.lang)}>
                    {asReceived(s.excerpt, s.lang)}
                  </span>
                  <span className="mt-auto flex flex-wrap items-center gap-2">
                    <UrgencyPill level={s.analysis.urgency} />
                    <LangTag lang={s.lang} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {open && (
          <article
            id="sample-brief"
            aria-labelledby="brief-title"
            className={`mt-4 min-w-0 wrap-anywhere overflow-clip rounded-lg border border-border bg-surface shadow-1 ${critical ? '' : 'slide-forward'}`}
          >
            <div className="flex justify-end border-b border-border p-4">
              <button type="button" className={btnSecondary} onClick={close}>
                <X size={20} aria-hidden="true" />
                {t.demo.close}
              </button>
            </div>
            <Brief
              key={scenario.id}
              scenario={scenario}
              linked={linked}
              setLinked={setLinked}
              ticks={checked[scenario.id] ?? {}}
              onTick={(key, value) =>
                setChecked({ ...checked, [scenario.id]: { ...checked[scenario.id], [key]: value } })
              }
              headingId="brief-title"
              onShare={() => onSelect(scenario.id)}
              headingRef={heading}
              holding={holding}
              bodyKey={`${run}-${holding}`}
              fadeIn={!critical && !replayed}
              card={card}
              extraAction={
                <button type="button" className={btnSecondary} onClick={replay} aria-disabled={running}>
                  <Play size={20} aria-hidden="true" />
                  {t.demo.replay}
                </button>
              }
              below={
                <>
                  {stage !== null && (
                    <div className="border-b border-border px-4 py-3 md:px-6">
                      <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        {t.demo.stages.map((name, i) => (
                          <li
                            key={name}
                            className={`flex items-center gap-1.5 ${i <= stage ? 'font-bold text-text' : 'text-text-muted'}`}
                          >
                            {stageDot(i, stage)}
                            {name}
                          </li>
                        ))}
                      </ol>
                      <p className="mt-1 text-xs text-text-muted">{t.demo.replayNote}</p>
                    </div>
                  )}
                  {/* Announced at once; it never waits for an animation. */}
                  <p role="status" className="sr-only">
                    {announced}
                  </p>
                </>
              }
            />
          </article>
        )}
      </div>
    </Section>
  );
}
