import { describe, expect, it, vi } from 'vitest'
import { relayFrame } from '~~/server/utils/relay-frame'

function createPeer(topics: string[] = []) {
  return {
    topics: new Set(topics),
    subscribe: vi.fn<(topic: string) => void>(),
    unsubscribe: vi.fn<(topic: string) => void>(),
    publish: vi.fn<(topic: string, data: unknown) => void>(),
    close: vi.fn<(code?: number, reason?: string) => void>(),
  }
}

function send(peer: ReturnType<typeof createPeer>, message: unknown) {
  const text = typeof message === 'string' ? message : JSON.stringify(message)
  relayFrame({ peer, text, maxFrameChars: 100, maxTopicsPerPeer: 2 })
}

describe('relayFrame', () => {
  it('passes on only the topic and the payload', () => {
    const peer = createPeer()
    send(peer, { type: 'publish', topic: 'room', payload: 'secret', extra: 1 })
    expect(peer.publish).toHaveBeenCalledWith('room', '{"topic":"room","payload":"secret"}')
  })

  it('disconnects a device that sends something else', () => {
    const peer = createPeer()
    send(peer, 'hello')
    expect(peer.close).toHaveBeenCalledWith(1008, 'invalid message')
  })

  it('disconnects a device whose message is too long', () => {
    const peer = createPeer()
    send(peer, { type: 'publish', topic: 'room', payload: 'x'.repeat(100) })
    expect(peer.close).toHaveBeenCalledWith(1008, 'message too long')
    expect(peer.publish).not.toHaveBeenCalled()
  })

  it('limits how many topics a device follows, and lets it repeat one', () => {
    const peer = createPeer(['a', 'b'])
    send(peer, { type: 'subscribe', topic: 'a' })
    expect(peer.close).not.toHaveBeenCalled()
    send(peer, { type: 'subscribe', topic: 'c' })
    expect(peer.close).toHaveBeenCalledWith(1008, 'too many topics')
  })
})
