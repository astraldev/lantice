import { once } from 'node:events'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { startRelay } from '#tests/support/relay-server.ts'

let relay: Awaited<ReturnType<typeof startRelay>>

beforeAll(async () => {
  relay = await startRelay({ maxFrameChars: 100, maxTopicsPerPeer: 2 })
})
afterAll(() => relay.stop())

async function connect() {
  const socket = new WebSocket(relay.url)
  await once(socket, 'open')
  return {
    socket,
    send: (message: object) => socket.send(JSON.stringify(message)),
    /** Resolves when the relay disconnects the device. */
    closed: once(socket, 'close').then(([event]) => ({
      code: event.code,
      reason: event.reason,
    })),
  }
}

describe('a device on the relay', () => {
  it('gets only the topic and the payload of what another device sends', async () => {
    const [receiver, sender] = await Promise.all([connect(), connect()])
    const received = once(receiver.socket, 'message')
    receiver.send({ type: 'subscribe', topic: 'room' })
    await expect.poll(() => relay.frames.some((text) => text.includes('subscribe'))).toBe(true)

    sender.send({ type: 'publish', topic: 'room', payload: 'secret', extra: 1 })

    const [event] = await received
    expect(event.data).toBe('{"topic":"room","payload":"secret"}')
  })

  it('is disconnected when it sends something else', async () => {
    const device = await connect()
    device.socket.send('hello')
    expect(await device.closed).toEqual({ code: 1008, reason: 'invalid message' })
  })

  it('is disconnected when its message is too long', async () => {
    const device = await connect()
    device.send({ type: 'publish', topic: 'room', payload: 'x'.repeat(100) })
    expect(await device.closed).toEqual({ code: 1008, reason: 'message too long' })
  })

  it('may repeat a topic, but is disconnected when it follows too many', async () => {
    const device = await connect()
    for (const topic of ['a', 'b', 'a']) {
      device.send({ type: 'subscribe', topic })
    }
    device.send({ type: 'subscribe', topic: 'c' })
    expect(await device.closed).toEqual({ code: 1008, reason: 'too many topics' })
    expect(relay.frames.at(-1)).toContain('"c"')
  })
})
