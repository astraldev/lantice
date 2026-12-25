import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '#shared': fileURLToPath(new URL('shared', import.meta.url)),
      '~~': fileURLToPath(new URL('.', import.meta.url)),
      '~': fileURLToPath(new URL('app', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/{integration,measure}/**/*.test.ts'],
    testTimeout: 20_000,

    // Without `package.json`, which every release changes.
    forceRerunTriggers: ['**/pnpm-lock.yaml', '**/{vitest,vite}.config.*'],

    provide: {
      /** CPU time that Cloudflare's free plan gives a request. */
      cpuLimitMs: 10,
      /** Limit for the first request, which also loads code. Cloudflare allows a Worker to exceed it at times. */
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
