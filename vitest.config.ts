import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/*.test.mjs'],
    coverage: {
      // Logic only. The interface and the microphone, share and motion helpers are checked in the browser.
      include: ['api/**/*.ts', 'src/lib/**/*.ts'],
      exclude: ['src/lib/use*.ts', 'src/lib/motion.ts', 'src/lib/styles.ts'],
      thresholds: { statements: 90, branches: 80, functions: 90, lines: 90 },
    },
  },
});
