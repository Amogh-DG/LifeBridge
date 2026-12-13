import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bike,
  Droplets,
  Eye,
  FileQuestion,
  Gauge,
  HeartPulse,
  Info,
  KeyRound,
  Languages,
  ListChecks,
  Phone,
  PhoneCall,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from '../components/Badges';
import Section from '../components/Section';
import { useLang } from '../i18n';
import { popIn } from '../lib/motion';
import { btnPrimary, container } from '../lib/styles';

const card = 'rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6';

function IconCard({
  icon: Icon,
  title,
  body,
  index,
  className = '',
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  index: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.li {...popIn(index, reduce)} className={`${card} ${className}`}>
      <Icon size={24} className="text-primary" aria-hidden="true" />
      <h3 className="mt-3 font-display text-lg font-bold">{title}</h3>
      <p className="mt-1 text-sm text-text-muted">{body}</p>
    </motion.li>
  );
}

const problemIcons = [Shuffle, Gauge, FileQuestion];
const trustIcons = [Sparkles, Eye, ListChecks, Phone, KeyRound, Languages];
const trustSpans = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-12',
];
const useIcons = [Droplets, Bike, HeartPulse, Search, Utensils, ShieldAlert];

export function Problem() {
  const { t } = useLang();
  return (
    <Section id="problem" {...t.sections.problem}>
      <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
        {t.content.problem.map((c, i) => (
          <IconCard key={c.title} index={i} icon={problemIcons[i]} {...c} />
        ))}
      </ul>
    </Section>
  );
}

export function HowItWorks() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  return (
    <Section id="how" {...t.sections.how}>
      <ol className="lg:grid lg:grid-cols-5 lg:gap-4">
        {t.content.how.map((step, i) => (
          <motion.li
            key={step.title}
            {...popIn(i, reduce)}
            className="relative flex gap-4 pb-6 last:pb-0 lg:block lg:pb-0"
          >
            {i < t.content.how.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-5 top-10 border-l-[1.5px] border-border-control lg:bottom-auto lg:left-10 lg:right-[-16px] lg:top-5 lg:border-l-0 lg:border-t-[1.5px]"
              />
            )}
            <span
              aria-hidden="true"
              className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary"
            >
              {i + 1}
            </span>
            <div className="lg:mt-3">
              <h3 className="font-display text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-sm text-text-muted">{step.body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </Section>
  );
}

export function Trust() {
  const { t } = useLang();
  return (
    <Section id="trust" {...t.sections.trust}>
      <ul className="grid gap-3 md:grid-cols-6 md:gap-4 lg:grid-cols-12">
        {t.content.trust.map((c, i) => (
          <IconCard
            key={c.title}
            index={i}
            icon={trustIcons[i]}
            {...c}
            className={`${i === 5 ? 'md:col-span-6' : 'md:col-span-3'} ${trustSpans[i]}`}
          />
        ))}
      </ul>
    </Section>
  );
}

export function WhereItHelps() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  return (
    <Section id="uses" {...t.sections.uses}>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {t.content.uses.map((c, i) => {
          const Icon = useIcons[i];
          return (
            <motion.li key={c.title} {...popIn(i, reduce)} className={`${card} flex gap-3`}>
              <Icon size={24} className="shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold">{c.title}</h3>
                <p className="mb-2 mt-1 text-sm text-text-muted">{c.body}</p>
                <Badge>{t.illustrative}</Badge>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </Section>
  );
}

export function ClosingCta() {
  const { t } = useLang();
  return (
    <Section id="cta" title={t.cta.title} center>
      <a href="#demo" className={btnPrimary}>
        {t.hero.cta}
        <ArrowRight size={20} aria-hidden="true" />
      </a>
    </Section>
  );
}

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-border bg-surface">
      <div className={`${container} space-y-2 py-8 text-xs text-text-muted`}>
        <p className="font-display text-base font-bold text-text">{t.appName}</p>
        <p className="flex gap-2">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t.footer.disclaimer}
        </p>
        <p className="flex gap-2">
          <PhoneCall size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t.footer.reminder}
        </p>
        <p>
          <a href="https://github.com/Amogh-DG/LifeBridge" className="inline-block py-1 text-primary underline">
            {t.footer.repo}
          </a>
        </p>
      </div>
    </footer>
  );
}
