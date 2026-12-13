import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { dur, easeOut } from '../lib/motion';
import { container } from '../lib/styles';

type Props = {
  id: string;
  title: string;
  lead?: string;
  eyebrow?: string;
  aside?: ReactNode;
  center?: boolean;
  instant?: boolean;
  page?: boolean;
  children: ReactNode;
};

// Shared frame for every section after the hero. The heading fades in once.
export default function Section({ id, title, lead, eyebrow, aside, center, instant, page, children }: Props) {
  const Heading = page ? 'h1' : 'h2';
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${container} py-8 md:py-12 ${center ? 'text-center' : ''}`}
    >
      <motion.div
        data-reveal
        initial={instant ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: dur.slow, ease: easeOut }}
      >
        <div
          className={`flex flex-wrap items-end justify-between gap-3 print:hidden ${center ? '!justify-center' : ''}`}
        >
          <div>
            {eyebrow && <p className="text-xs font-bold text-primary">{eyebrow}</p>}
            <Heading id={`${id}-title`} className="text-xl md:text-2xl">
              {title}
            </Heading>
            {lead && <p className="mt-2 max-w-[60ch] text-base text-text-muted">{lead}</p>}
          </div>
          {aside}
        </div>
      </motion.div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
