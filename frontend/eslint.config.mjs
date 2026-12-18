import { createConfigForNuxt } from '@nuxt/eslint-config/flat';

export default createConfigForNuxt({
  features: {
    vue: true,
    ts: true,
    format: true,
    test: true,
    nuxt: true
  }
});
