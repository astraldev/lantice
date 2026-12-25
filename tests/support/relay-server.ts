import { createServer } from 'node:http'

import nodeAdapter from 'crossws/adapters/node'
import { relayFrame } from '~~/server/utils/relay-frame'

interface RelayLimits {
  /** Longest message a device may send, in characters. */
  maxFrameChars: number
  /** Topics that a device may follow at once. */
  maxTopicsPerPeer: number
}

/** Start the app's relay on a free port of this computer. */
export async function startRelay(limits: RelayLimits) {
  const server = createServer()
  /** Every message that reached the relay. */
  const frames: string[] = []
  const adapter = nodeAdapter({
    hooks: {
      message(peer, message) {
        const text = message.text()
        frames.push(text)
        relayFrame({ peer, text, ...limits })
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

  function stop() {
    server.closeAllConnections()
    server.close()
  }

  return { url: `ws://127.0.0.1:${address.port}`, frames, stop }
}
