/*
 * Vitest configuration for Rollcall unit tests (data jobs, statistics, i18n parity).
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.mjs'],
    environment: 'node',
  },
});
