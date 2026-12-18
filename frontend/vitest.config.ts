import { defineVitestConfig } from '@nuxt/test-utils/config';

export default defineVitestConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules', '.nuxt', 'dist', '**/*.d.ts', '**/*.config.*', '**/mock*', 'screens/**']
    }
  }
});
