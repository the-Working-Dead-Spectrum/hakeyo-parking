const js = require('@eslint/js');
const typescriptEslint = require('typescript-eslint');

module.exports = [
  js.configs.recommended,
  ...typescriptEslint.configs.recommended,
  {
    ignores: ['node_modules', 'dist', '.nuxt', 'frontend/.nuxt', 'backend/dist', 'frontend/dist']
  },
  {
    files: ['**/*.ts', '**/*.js'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }]
    }
  }
];