import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '~~': fileURLToPath(new URL('.', import.meta.url)),
      '~': fileURLToPath(new URL('app', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/{unit,integration,measure}/**/*.test.ts'],
    testTimeout: 20_000,
    // With `--changed`, these run every test. A release changes only the version in `package.json`.
    forceRerunTriggers: ['**/pnpm-lock.yaml', '**/{vitest,vite}.config.*'],
    provide: {
      /** CPU time that Cloudflare's free plan gives a request. */
      cpuLimitMs: 10,
      /** The first request also loads code. Cloudflare lets a Worker go over the limit now and then. */
      cpuFirstLimitMs: 20,
      /** Requests to average. The app allows 60 lookups a minute. */
      cpuRequests: 50,
    },
    // Lets a test load a second copy of the package to act as a second device.
    server: { deps: { inline: [/@trystero-p2p/] } },
  },
})

declare module 'vitest' {
  export interface ProvidedContext {
    cpuLimitMs: number
    cpuFirstLimitMs: number
    cpuRequests: number
  }
}
