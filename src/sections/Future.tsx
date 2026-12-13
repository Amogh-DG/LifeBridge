import { motion, useReducedMotion } from 'framer-motion';
import { LayoutDashboard, Map } from 'lucide-react';
import { Badge } from '../components/Badges';
import Section from '../components/Section';
import { useLang } from '../i18n';
import { popIn } from '../lib/motion';

const icons = [LayoutDashboard, Map];

export default function Future() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  return (
    <Section id="future" title={t.future.title} aside={<Badge>{t.future.badge}</Badge>}>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
        {t.future.items.map((item, i) => {
          const Icon = icons[i];
          return (
            <motion.li
              key={item}
              {...popIn(i, reduce)}
              className="flex gap-3 rounded-lg border border-dashed border-border-control p-4 text-sm md:p-6"
            >
              <Icon size={24} className="shrink-0 text-text-muted" aria-hidden="true" />
              {item}
            </motion.li>
          );
        })}
      </ul>
    </Section>
  );
}
