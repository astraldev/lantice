import { defineUnlighthouseConfig } from 'unlighthouse/config'

export default defineUnlighthouseConfig({
  site: 'http://localhost:3000',
  // The other practice pages differ only in their language and level.
  urls: [
    '/',
    '/dictionary',
    '/languages',
    '/onboarding',
    '/practice',
    '/practice/fr/a1',
    '/privacy',
    '/profile',
    '/settings',
    '/terms',
  ],
  scanner: { perfConcurrency: 'serial' },
  // Three pages stay out of search on purpose.
  lighthouseOptions: { skipAudits: ['is-crawlable'] },
  ci: { budget: 85 },
})
