import { afterAll, beforeAll, vi } from 'vitest'
import { RTCPeerConnection } from 'werift'

import { startRelay } from '#tests/support/relay-server.ts'

import { describeDeviceLink } from './device-link-contract'

const SEARCH_TIMEOUT_MS = 4000

let relay: Awaited<ReturnType<typeof startRelay>>

beforeAll(async () => {
  // Node has no WebRTC, so a real implementation stands in for the browser's.
  vi.stubGlobal('RTCPeerConnection', RTCPeerConnection)
  relay = await startRelay({ maxFrameChars: 65_536, maxTopicsPerPeer: 16 })
})

afterAll(() => {
  vi.unstubAllGlobals()
  relay.stop()
})

describeDeviceLink('copying progress between two devices', {
  async createDevice() {
    // A fresh copy of the package has its own peer id, like a second browser.
    vi.resetModules()
    const { PeerLink } = await import('~/utils/sync/peer-link/peer-link')
    return new PeerLink({ relayUrl: relay.url, searchTimeoutMs: SEARCH_TIMEOUT_MS })
  },
  readRelayedText: () => relay.frames.join('\n'),
})
