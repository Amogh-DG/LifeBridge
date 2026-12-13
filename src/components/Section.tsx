import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { dur, easeOut } from '../lib/motion';
import { container } from '../lib/styles';

type Props = { id: string; title: string; lead?: string; eyebrow?: string; aside?: ReactNode; center?: boolean; instant?: boolean; children: ReactNode };

// Shared frame for every section after the hero. Fades in once; no movement.
export default function Section({ id, title, lead, eyebrow, aside, center, instant, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${container} py-8 md:py-12 ${center ? 'text-center' : ''}`}>
      <motion.div
        className="print:!opacity-100"
        initial={instant ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: dur.slow, ease: easeOut }}
      >
        <div className={`flex flex-wrap items-end justify-between gap-3 print:hidden ${center ? '!justify-center' : ''}`}>
          <div>
            {eyebrow && <p className="text-xs font-bold text-primary">{eyebrow}</p>}
            <h2 id={`${id}-title`} className="text-xl md:text-2xl">
              {title}
            </h2>
            {lead && <p className="mt-2 max-w-[60ch] text-base text-text-muted">{lead}</p>}
          </div>
          {aside}
        </div>
        <div className="mt-6">{children}</div>
      </motion.div>
    </section>
  );
}
