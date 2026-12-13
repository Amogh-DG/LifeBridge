// Shared timing from design-system/MASTER.md section 5. Seconds, for Framer Motion.
export const dur = { fast: 0.15, base: 0.2, slow: 0.32 };
export const easeOut: [number, number, number, number] = [0.2, 0.8, 0.2, 1];
export const STAGGER = 0.04;
export const HERO_STAGGER = 0.06;
export const STAGE_MS = 300;

// Fade up once. Reduced motion: no movement and no stagger.
export const fadeUp = (delay: number, reduce: boolean | null) => ({
  initial: { opacity: 0, y: reduce ? 0 : 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: dur.slow, ease: easeOut, delay: reduce ? 0 : delay },
});
