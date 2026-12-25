import { relayFrame } from '~~/server/utils/relay-frame'

/**
 * Relays the messages with which two devices find each other. They are encrypted, and nothing
 * is stored.
 */
export default defineWebSocketHandler({
  message(peer, frame) {
    relayFrame({ peer, text: frame.text(), ...useRuntimeConfig().relay })
  },
})
