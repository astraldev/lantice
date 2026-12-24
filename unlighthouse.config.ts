import { defineUnlighthouseConfig } from 'unlighthouse/config'

const [shard = 1, shards = 1] = (process.env.SHARD ?? '1/1').split('/').map(Number)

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
  ].filter((_, index) => index % shards === shard - 1),
  scanner: { perfConcurrency: 'serial' },
  // Three pages stay out of search on purpose.
  lighthouseOptions: { skipAudits: ['is-crawlable'] },
  ci: { budget: 85 },
})
