import { defineConfig } from 'oxfmt'

export default defineConfig({
  printWidth: 95,
  tabWidth: 2,
  useTabs: false,
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  vueIndentScriptAndStyle: false,
  sortImports: {
    order: 'asc',
  },
  sortTailwindcss: {
    stylesheet: './app/assets/css/main.css',
    functions: ['cn', 'cva'],
  },
  ignorePatterns: [
    '.nuxt',
    '.output',
    '.nitro',
    'dist',
    'node_modules',
    'pnpm-lock.yaml',
    'public/corpus',
    '.claude/skills/code-writing',
    '.claude/skills/writing',
    'skills-lock.json',
  ],
})
