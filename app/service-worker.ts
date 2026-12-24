import { clientsClaim } from '@vite-pwa/workbox-swkit/core'
import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from '@vite-pwa/workbox-swkit/precaching'
import type { PrecacheEntry } from '@vite-pwa/workbox-swkit/precaching/types'
import { registerRoute } from '@vite-pwa/workbox-swkit/routing'
import { NetworkFirst, StaleWhileRevalidate } from '@vite-pwa/workbox-swkit/strategies'

import { STORY_CACHE } from '~/utils/story-cache'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (PrecacheEntry | string)[] }

// A new worker waits until every tab is closed or someone presses Reload, so an open page keeps
// the files it started with.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})
clientsClaim()
cleanupOutdatedCaches()

// Pages come from the network, so nobody is kept on an old version. The copy saved with the
// worker is used without a connection, or with one that takes too long.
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
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/corpus/'),
  new StaleWhileRevalidate({ cacheName: STORY_CACHE }),
)
