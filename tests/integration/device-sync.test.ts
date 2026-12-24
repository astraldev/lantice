import { createServer } from 'node:http'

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
  // Node has no WebRTC, so a real implementation stands in for the browser's.
  vi.stubGlobal('RTCPeerConnection', RTCPeerConnection)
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
  const address = server.address()
  if (typeof address !== 'object' || !address) {
    throw new Error('The relay did not start')
  }
  relayUrl = `ws://127.0.0.1:${address.port}`
})

afterAll(() => {
  vi.unstubAllGlobals()
  server.closeAllConnections()
  server.close()
})

describeDeviceLink('copying progress between two devices', {
  async createDevice() {
    // A fresh copy of the package has its own peer id, like a second browser.
    vi.resetModules()
    const { PeerLink } = await import('~/utils/sync/peer-link/peer-link')
    return new PeerLink({
      relayUrl,
      searchTimeoutMs: SEARCH_TIMEOUT_MS,
    })
  },
  readRelayedText: () => frames.join('\n'),
})
