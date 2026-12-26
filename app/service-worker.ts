import { clientsClaim } from '@vite-pwa/workbox-swkit/core'
import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from '@vite-pwa/workbox-swkit/precaching'
import type { PrecacheEntry } from '@vite-pwa/workbox-swkit/precaching/types'
import { registerRoute } from '@vite-pwa/workbox-swkit/routing'
import { NetworkFirst, StaleWhileRevalidate } from '@vite-pwa/workbox-swkit/strategies'

import { STORY_CACHE } from '~/utils/storage/story-cache'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (PrecacheEntry | string)[] }

// A new worker waits until all tabs are closed or the person presses Reload. An open page
// keeps the files it was loaded with.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})
clientsClaim()
cleanupOutdatedCaches()

// Pages load from the network, so everyone gets the latest version. Offline, or after a
// timeout, the copy saved with the worker is used.
registerRoute(
  ({ request, url, sameOrigin }) =>
    sameOrigin && (request.mode === 'navigate' || url.pathname.endsWith('/_payload.json')),
  new NetworkFirst({
    networkTimeoutSeconds: 3,
    plugins: [
      {
        cacheWillUpdate: async () => null,
        cachedResponseWillBeUsed: ({ request }) =>
          matchPrecache(new URL(request.url).pathname),
      },
    ],
  }),
)

precacheAndRoute(self.__WB_MANIFEST, { parallel: { enabled: true, concurrency: 10 } })

registerRoute(
  ({ request, url, sameOrigin }) =>
    sameOrigin && url.pathname.startsWith('/corpus/') && request.cache !== 'reload',
  new StaleWhileRevalidate({ cacheName: STORY_CACHE }),
)
