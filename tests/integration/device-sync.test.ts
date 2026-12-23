import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

import type { Hooks } from 'crossws'
import nodeAdapter from 'crossws/adapters/node'
import { afterAll, beforeAll, vi } from 'vitest'
import { RTCPeerConnection } from 'werift'

import { describeDeviceLink } from './device-link-contract'

const SEARCH_TIMEOUT_MS = 4000

const server = createServer()
const frames: string[] = []
let relayUrl = ''

beforeAll(async () => {
  // Nitro provides this helper globally, so the relay under test is the one the app ships.
  vi.stubGlobal('defineWebSocketHandler', (hooks: Partial<Hooks>) => hooks)
  const { default: hooks } = await import('~~/server/routes/_ws')
  const adapter = nodeAdapter({
    hooks: {
      ...hooks,
      message(peer, message) {
        frames.push(message.text())
        return hooks.message?.(peer, message)
      },
    },
  })
  server.on('upgrade', adapter.handleUpgrade)
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address() as AddressInfo
  relayUrl = `ws://127.0.0.1:${port}`
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
})

describeDeviceLink('copying progress between two devices', {
  async createDevice() {
    // A fresh copy of the package has its own peer id, like a second browser.
    vi.resetModules()
    const { TrysteroLink } = await import('~/utils/sync/trystero-link')
    return new TrysteroLink({
      relayUrl,
      searchTimeoutMs: SEARCH_TIMEOUT_MS,
      rtcPolyfill: RTCPeerConnection as never,
    })
  },
  readRelayedText: () => frames.join('\n'),
})
