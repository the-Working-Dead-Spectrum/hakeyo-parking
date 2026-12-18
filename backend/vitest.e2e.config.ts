import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.e2e-spec.ts'],
    coverage: false,
    setupFiles: ['src/test/setup-e2e.ts'],
    testTimeout: 30000
  }
});