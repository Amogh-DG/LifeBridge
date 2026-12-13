import { ArrowDown, ArrowRight, CircleAlert, FileText, ListChecks, Phone, Workflow } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Badge, LangTag, SourceChip } from '../components/Badges';
import { asReceived, htmlLang, scenarios } from '../data/scenarios';
import { useLang } from '../i18n';
import { HERO_STAGGER, dur, easeOut, fadeUp } from '../lib/motion';
import { btnPrimary, container } from '../lib/styles';

const outputIcons = [FileText, CircleAlert, ListChecks, Phone];

// Connector paths in a 40 by 100 box, stretched to the column height.
function Connector({ from, to, delay }: { from: number[]; to: number[]; delay: number }) {
  const reduce = useReducedMotion();
  const paths = from.flatMap((a) => to.map((b) => `M0 ${a} C20 ${a} 20 ${b} 40 ${b}`));
  return (
    // Draws left to right by scaling, so only transform and opacity change.
    <motion.svg
      initial={reduce ? false : { opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: dur.slow, ease: easeOut, delay }}
      style={{ originX: 0 }}
      viewBox="0 0 40 100"
      preserveAspectRatio="none"
      className="hidden h-full w-10 md:block"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="var(--border-control)"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </motion.svg>
  );
}

const Down = () => <ArrowDown size={20} className="mx-auto text-text-muted md:hidden" aria-hidden="true" />;

export default function Hero() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const node = (i: number) => fadeUp(i * HERO_STAGGER, reduce);
  return (
    <section id="hero" aria-labelledby="hero-title" className={`${container} py-8 text-center`}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: dur.slow, ease: easeOut }}
      >
        <Badge icon={Workflow} className="border border-border bg-surface text-text-muted">
          {t.hero.badge}
        </Badge>
        <h1 id="hero-title" className="mt-4 text-hero text-balance md:text-hero-md lg:text-hero-lg">
          <span className="md:block">{t.hero.title1}</span> <span className="md:block">{t.hero.title2}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[60ch] text-base text-text-muted">{t.hero.lead}</p>
        <a href="#demo" className={`${btnPrimary} mt-4`}>
          {t.hero.cta}
          <ArrowRight size={20} aria-hidden="true" />
        </a>
      </motion.div>

      <figure className="mx-auto mt-6 max-w-[680px] rounded-lg border border-border bg-surface p-4 text-left shadow-1 md:p-6">
        <figcaption className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold">{t.hero.rawInputs}</span>
          <Badge>{t.sampleData}</Badge>
        </figcaption>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto] md:items-stretch md:gap-0">
          <ul className="flex flex-col justify-around gap-3">
            {scenarios.slice(0, 2).map((s, i) => (
              <motion.li key={s.id} {...node(i)} className="rounded-sm border border-border p-3">
                <p className="text-xs" lang={htmlLang(s.lang)}>
                  {asReceived(s.excerpt, s.lang)}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-2">
                  <SourceChip source={s.input.type} />
                  <LangTag lang={s.lang} />
                </p>
              </motion.li>
            ))}
          </ul>
          <Connector from={[25, 75]} to={[50]} delay={2 * HERO_STAGGER} />
          <Down />
          <motion.div {...node(3)} className="flex items-center justify-center">
            <p className="inline-flex min-h-12 items-center gap-2 rounded-md border-2 border-primary bg-primary-tint px-4 text-sm font-bold text-primary">
              <Workflow size={20} aria-hidden="true" />
              {t.hero.gemini}
            </p>
          </motion.div>
          <Connector from={[50]} to={[12.5, 37.5, 62.5, 87.5]} delay={4 * HERO_STAGGER} />
          <Down />
          <ul className="flex flex-col justify-around gap-2">
            {t.hero.outputs.map((label, i) => {
              const Icon = outputIcons[i];
              return (
                <motion.li
                  key={label}
                  {...node(5 + i)}
                  className="flex min-h-9 items-center gap-2 rounded-sm border border-border px-3 text-xs font-medium"
                >
                  <Icon size={16} className="shrink-0 text-text-muted" aria-hidden="true" />
                  {label}
                </motion.li>
              );
            })}
          </ul>
        </div>
      </figure>
    </section>
  );
}
