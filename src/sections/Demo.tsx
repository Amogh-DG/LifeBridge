import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Badge, LangTag, UrgencyPill, sourceIcon } from '../components/Badges';
import Brief from '../components/Brief';
import Section from '../components/Section';
import { asReceived, htmlLang, scenarios, type Localized } from '../data/scenarios';
import { useLang } from '../i18n';
import { STAGE_MS, STAGGER, fadeUp } from '../lib/motion';
import { btnSecondary } from '../lib/styles';
import LiveMode from './LiveMode';

export default function Demo({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  // Ticks per scenario, keyed "group-index". Memory only: lost on reload.
  const [checked, setChecked] = useState<Record<string, Record<string, boolean>>>({});
  const [linked, setLinked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const moved = useRef(false);

  const scenario = scenarios.find((s) => s.id === selectedId)!;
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
    setLinked(null);
    setStage(null);
    setRun(0);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      moved.current = true;
      setOpen(true);
    }
  };

  return (
    <Section id="demo" instant page {...t.sections.demo} aside={<Badge>{t.sampleData}</Badge>}>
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
          <Brief
            key={scenario.id}
            scenario={scenario}
            linked={linked}
            setLinked={setLinked}
            ticks={checked[scenario.id] ?? {}}
            onTick={(key, value) => setChecked({ ...checked, [scenario.id]: { ...checked[scenario.id], [key]: value } })}
            headingId="brief-title"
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
              </>
            }
          />
        </article>
      </div>
      </div>
      <LiveMode />
    </Section>
  );
}
