import { relayFrame } from '~~/server/utils/relay-frame'

/**
 * Introduces two devices that sync. It cannot read their messages, which are encrypted, and stores
 * nothing.
 */
export default defineWebSocketHandler({
  message(peer, frame) {
    relayFrame({ peer, text: frame.text(), ...useRuntimeConfig().relay })
  },
})
