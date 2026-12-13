import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Badge, LangTag, UrgencyPill, sourceIcon } from '../components/Badges';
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
  // True once the list and brief have swapped, so the first paint does not slide.
  const [moved, setMoved] = useState(false);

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
  const back = () => {
    setMoved(true);
    setOpen(false);
  };

  // On narrow screens the list and the brief take turns, sliding once they have swapped.
  let listClass = moved ? 'slide-back' : '';
  if (open) listClass = 'hidden';
  let briefClass = critical ? '' : 'slide-forward';
  if (!open) briefClass = 'hidden';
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
      else if (open) back();
      return;
    }
    const row = scenarios.findIndex((s) => rows.current[s.id] === e.target);
    const step = { arrowdown: 1, j: 1, arrowup: -1, k: -1 }[e.key.toLowerCase()];
    if (row < 0 || !step) return;
    e.preventDefault();
    rows.current[scenarios[(row + step + scenarios.length) % scenarios.length].id]?.focus();
  };

  useEffect(() => {
    if (!moved) return;
    if (open) heading.current?.focus();
    else rows.current[selectedId]?.focus();
  }, [moved, open, selectedId]);

  const select = (id: string) => {
    onSelect(id);
    setLinked(null);
    setStage(null);
    setRun(0);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setMoved(true);
      setOpen(true);
    }
  };

  return (
    <Section id="demo" instant page {...t.sections.demo} aside={<Badge>{t.sampleData}</Badge>}>
      <LiveMode onResult={onLive} />
      <div onKeyDown={onKeyDown}>
        <div className="mt-6 overflow-clip rounded-lg border border-border bg-surface shadow-1 lg:grid lg:grid-cols-[340px_1fr]">
          <div className={`border-border lg:sticky lg:top-0 lg:block lg:self-start lg:border-r ${listClass}`}>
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

          <article aria-labelledby="brief-title" className={`min-w-0 lg:block ${briefClass}`}>
            {open && (
              <div className="border-b border-border p-4 lg:hidden">
                <button type="button" className={btnSecondary} onClick={back}>
                  <ArrowLeft size={20} aria-hidden="true" />
                  {t.demo.back}
                </button>
              </div>
            )}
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
        </div>
      </div>
    </Section>
  );
}
