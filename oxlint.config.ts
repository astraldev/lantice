import { defineConfig } from 'oxlint'

export default defineConfig({
  plugins: ['eslint', 'typescript', 'oxc', 'import', 'promise', 'unicorn', 'vue'],
  categories: {
    correctness: 'error',
    suspicious: 'warn',
  },
  rules: {
    'typescript/no-explicit-any': 'error',
    'no-console': 'warn',
    'no-debugger': 'error',
    eqeqeq: 'error',
    'no-underscore-dangle': ['warn', { allow: ['__WB_MANIFEST'] }],
    curly: 'error',
  },
  overrides: [
    {
      files: ['tests/**/*.test.ts'],
      plugins: ['vitest'],
    },
  ],
  ignorePatterns: [
    '.nuxt',
    '.output',
    '.nitro',
    'dist',
    'node_modules',
    'public/corpus',
    '.claude/skills/code-writing',
  ],
})
