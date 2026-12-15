/// <reference types="vitest/config" />
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The real schedule never goes to git (see docs/adr/0002). The deploy writes it from the
// ESCALA_JSON secret; without it (and always in tests) the fictitious example is used.
const realSchedule = fileURLToPath(new URL('./src/data/escala.json', import.meta.url));
const exampleSchedule = fileURLToPath(new URL('./src/data/escala.exemplo.json', import.meta.url));
// Same for the colleagues, from the COLEGAS_JSON secret (docs/adr/0006).
const realColleagues = fileURLToPath(new URL('./src/data/colegas.json', import.meta.url));
const exampleColleagues = fileURLToPath(
  new URL('./src/data/colegas.exemplo.json', import.meta.url),
);

// Tests always use the example; dev and build use the real file when it exists.
function dataFile(mode: string, real: string, example: string): string {
  return mode !== 'test' && existsSync(real) ? real : example;
}

export default defineConfig(({ mode }) => ({
  // GitHub Pages serves the site under /<repository-name>/.
  base: '/painel-de-escala/',
  plugins: [react()],
  resolve: {
    alias: {
      '@escala': dataFile(mode, realSchedule, exampleSchedule),
      '@colegas': dataFile(mode, realColleagues, exampleColleagues),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // main.tsx only mounts the app; the rest is test code.
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
      thresholds: { lines: 70, functions: 70, branches: 70, statements: 70 },
    },
  },
}));
