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
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: ['../*'], message: 'Use an alias: ~/, #shared/, #scripts/ or #tests/.' },
          { group: ['~~/shared/*'], message: 'Use #shared/.' },
        ],
      },
    ],
  },
  overrides: [
    {
      files: ['tests/**/*.test.ts'],
      plugins: ['vitest'],
    },
  ],
  ignorePatterns: ['public/corpus', '.claude/skills/code-writing'],
})
