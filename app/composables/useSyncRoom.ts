import { useWebSocket } from '@vueuse/core'
import * as v from 'valibot'
import { ref } from 'vue'
import { syncMessageSchema } from '~~/shared/utils/syncProtocol'
import type { SyncErrorCode, SyncMessage, SyncRole } from '~~/shared/utils/syncProtocol'

const ERROR_TEXTS: Record<SyncErrorCode, string> = {
  invalid_message:
    'The two devices could not understand each other. Reload both and try again.',
  code_taken: 'That code is in use. Try again for a new one.',
  room_not_found: 'No device is showing this code. Check it and try again.',
  room_full: 'Another device already used this code.',
  too_large: 'There is too much progress to send this way. Use a backup file instead.',
  expired: 'The code expired after 5 minutes. Try again for a new one.',
}
const CONNECTION_ERROR = 'The connection was lost. Check your internet and try again.'

export interface SyncRoomOptions {
  /** Whether this device sends its progress or receives it. */
  role: SyncRole
  /** Called for each valid message from the other device. */
  onMessage: (message: SyncMessage) => void
}

/** Join a short-lived room that relays messages between two devices. */
export function useSyncRoom(options: SyncRoomOptions) {
  const errorText = ref('')
  const config = useRuntimeConfig()
  const origin = useRequestURL().origin
  const relayUrl = config.public.relayUrl || `${origin.replace(/^http/, 'ws')}/_ws`

  let joinCode = ''
  let isLeaving = false

  const socket = useWebSocket(relayUrl, {
    immediate: false,
    autoConnect: false,
    onConnected: () => send({ type: 'join', code: joinCode, role: options.role }),
    onMessage: (_, event) => receive(event.data),
    onDisconnected: () => {
      if (!isLeaving && !errorText.value) errorText.value = CONNECTION_ERROR
    },
  })

  function send(message: SyncMessage) {
    socket.send(JSON.stringify(message))
  }

  function receive(frame: unknown) {
    if (typeof frame !== 'string') return
    const result = v.safeParse(syncMessageSchema, JSON.parse(frame))
    if (!result.success) return
    if (result.output.type === 'error') {
      errorText.value = ERROR_TEXTS[result.output.code]
      return
    }
    options.onMessage(result.output)
  }

  function join(code: string) {
    errorText.value = ''
    isLeaving = false
    joinCode = code
    socket.open()
  }

  function leave() {
    isLeaving = true
    socket.close()
  }

  function fail(text: string) {
    errorText.value = text
    leave()
  }

  return { errorText, join, leave, fail, send }
}
