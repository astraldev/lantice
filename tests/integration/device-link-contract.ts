import { describe, expect, it, vi } from 'vitest'

import type { DeviceLink } from '~/utils/sync/device-link'

export interface DeviceLinkHarness {
  /** Create a link that behaves like a separate device. */
  createDevice: () => Promise<DeviceLink>
  /** Everything the server has seen so far. */
  readRelayedText: () => string
}

const CODE = 'K7QM2XNP'
const OTHER_CODE = 'K7QZZZZZ'
const LARGE_TEXT = 'été 猫 كتاب '.repeat(100_000)

const accept = async () => {}

/** Behavior every `DeviceLink` must have, whichever package is underneath. */
export function describeDeviceLink(name: string, harness: DeviceLinkHarness) {
  describe(name, () => {
    async function createPair() {
      const { signal, abort } = createAbort()
      const sender = await harness.createDevice()
      const receiver = await harness.createDevice()
      return { sender, receiver, signal, abort }
    }

    it('copies a large text without changing it', async () => {
      const { sender, receiver, signal } = await createPair()
      const onReceive = vi.fn(accept)
      await Promise.all([
        sender.share({ code: CODE, signal, onRequest: async () => LARGE_TEXT }),
        receiver.receive({ code: CODE, signal, onReceive }),
      ])
      expect(onReceive).toHaveBeenCalledOnce()
      expect(onReceive.mock.calls[0]?.[0] === LARGE_TEXT).toBe(true)
    })

    it('never shows the text or the code to the server', async () => {
      const { sender, receiver, signal } = await createPair()
      await Promise.all([
        sender.share({ code: CODE, signal, onRequest: async () => 'private-progress' }),
        receiver.receive({ code: CODE, signal, onReceive: accept }),
      ])
      expect(harness.readRelayedText()).not.toBe('')
      expect(harness.readRelayedText()).not.toContain('private-progress')
      expect(harness.readRelayedText()).not.toContain(CODE)
    })

    it('sends nothing when the sender declines', async () => {
      const { sender, receiver, signal } = await createPair()
      const onReceive = vi.fn(accept)
      const results = await Promise.allSettled([
        sender.share({ code: CODE, signal, onRequest: async () => null }),
        receiver.receive({ code: CODE, signal, onReceive }),
      ])
      expect(results).toMatchObject([
        { status: 'rejected', reason: { reason: 'declined' } },
        { status: 'rejected', reason: { reason: 'declined' } },
      ])
      expect(onReceive).not.toHaveBeenCalled()
    })

    it('does not find a device that shows another code', async () => {
      const { sender, receiver, signal, abort } = await createPair()
      const onRequest = vi.fn(async () => 'text')
      const sharing = sender.share({ code: OTHER_CODE, signal, onRequest })
      await expect(
        receiver.receive({ code: CODE, signal, onReceive: accept }),
      ).rejects.toMatchObject({ reason: 'not_found' })
      expect(onRequest).not.toHaveBeenCalled()
      abort()
      await expect(sharing).rejects.toMatchObject({ reason: 'disconnected' })
    })

    it('tells the receiver when the sender leaves before answering', async () => {
      const { sender, receiver, signal } = await createPair()
      const leaving = createAbort()
      const sharing = sender.share({
        code: CODE,
        signal: leaving.signal,
        onRequest: () => {
          leaving.abort()
          return new Promise(() => {})
        },
      })
      const receiving = receiver.receive({ code: CODE, signal, onReceive: accept })
      const results = await Promise.allSettled([sharing, receiving])
      expect(results).toMatchObject([
        { status: 'rejected', reason: { reason: 'disconnected' } },
        { status: 'rejected', reason: { reason: 'disconnected' } },
      ])
    })

    it('tells the sender when the receiver could not save', async () => {
      const { sender, receiver, signal } = await createPair()
      const results = await Promise.allSettled([
        sender.share({ code: CODE, signal, onRequest: async () => 'broken' }),
        receiver.receive({
          code: CODE,
          signal,
          onReceive: () => Promise.reject(new Error('Not a snapshot')),
        }),
      ])
      expect(results).toMatchObject([
        { status: 'rejected', reason: { reason: 'not_saved' } },
        { status: 'rejected', reason: { reason: 'not_saved' } },
      ])
    })
  })
}

function createAbort() {
  const controller = new AbortController()
  return { signal: controller.signal, abort: () => controller.abort() }
}
