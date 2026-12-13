// Shared class strings for the button variants in design-system/MASTER.md section 6.
const base =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-bold press aria-disabled:cursor-default aria-disabled:opacity-50';
export const btnPrimary = `${base} bg-primary px-6 text-on-primary hover:bg-primary-hover`;
export const btnSecondary = `${base} border-[1.5px] border-border-control bg-surface px-3 text-text md:px-4 hover:bg-surface-muted`;
export const container = 'mx-auto w-full max-w-[1040px] px-4 md:px-8';
export const iconButton =
  'press inline-flex size-11 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-border-control bg-surface text-text hover:bg-surface-muted';
