import { joinRoom } from '@trystero-p2p/ws-relay'
import type { RequestAction, Room, RoomErrorCode } from '@trystero-p2p/ws-relay'
import { minutesToMilliseconds } from 'date-fns'

import { DeviceLinkError } from './device-link'
import type {
  DeviceLink,
  DeviceLinkFailure,
  ReceiveOptions,
  ShareOptions,
} from './device-link'

export interface TrysteroLinkOptions {
  /** WebSocket address of the server that introduces the devices. */
  relayUrl: string
  /** How long to look for the other device. @default 30000 */
  searchTimeoutMs?: number
  /** WebRTC implementation for runtimes without one. */
  rtcPolyfill?: typeof RTCPeerConnection
}

const APP_ID = 'practice-language'
const ROOM_ID_LENGTH = 3
const SEARCH_TIMEOUT_MS = 30_000
const ANSWER_TIMEOUT_MS = minutesToMilliseconds(5)

const FAILURE_BY_ROOM_ERROR: Partial<Record<RoomErrorCode, DeviceLinkFailure>> = {
  'room-full': 'busy',
  'relay-failed': 'unreachable',
  'peer-connect-failed': 'unreachable',
}

/** One copy between two devices, from joining the room to leaving it. */
class CopySession {
  readonly room: Room
  readonly copyAction: RequestAction<null, string | null>
  readonly confirmAction: RequestAction<boolean, null>
  private readonly outcome = Promise.withResolvers<void>()

  constructor(code: string, options: TrysteroLinkOptions) {
    this.room = joinRoom(
      {
        appId: APP_ID,
        password: code,
        maxUsers: 2,
        identity: 'none',
        relayConfig: { urls: [options.relayUrl] },
        rtcPolyfill: options.rtcPolyfill,
      },
      code.slice(0, ROOM_ID_LENGTH),
    )
    this.copyAction = this.room.makeAction<null, string | null>('copy', { kind: 'request' })
    this.confirmAction = this.room.makeAction<boolean, null>('confirm', { kind: 'request' })
    this.room.onError((error) => {
      const reason = FAILURE_BY_ROOM_ERROR[error.code]
      if (reason) {
        this.fail(reason)
      }
    })
  }

  fail(reason: DeviceLinkFailure): void {
    this.outcome.reject(new DeviceLinkError(reason))
  }

  finish(isSaved: boolean): void {
    if (isSaved) {
      this.outcome.resolve()
      return
    }
    this.fail('not_saved')
  }

  /** Resolve once the text is saved, and leave the room either way. */
  async run(signal: AbortSignal): Promise<void> {
    const cancel = () => this.fail('disconnected')
    signal.addEventListener('abort', cancel, { once: true })
    if (signal.aborted) {
      cancel()
    }

    try {
      await this.outcome.promise
    } finally {
      signal.removeEventListener('abort', cancel)
      await this.room.leave()
    }
  }
}

/** Device link over an encrypted peer-to-peer connection. */
export class TrysteroLink implements DeviceLink {
  private readonly options: TrysteroLinkOptions

  constructor(options: TrysteroLinkOptions) {
    this.options = options
  }

  async share(options: ShareOptions): Promise<void> {
    const session = new CopySession(options.code, this.options)
    let leaveReason: DeviceLinkFailure = 'disconnected'

    session.copyAction.onRequest(async () => {
      const text = await options.onRequest()
      if (text === null) {
        leaveReason = 'declined'
      }
      return text
    })
    session.confirmAction.onRequest((isSaved) => {
      session.finish(isSaved)
      return null
    })
    session.room.onPeerLeave(() => session.fail(leaveReason))

    await session.run(options.signal)
  }

  async receive(options: ReceiveOptions): Promise<void> {
    const session = new CopySession(options.code, this.options)
    const searchTimer = setTimeout(
      () => session.fail('not_found'),
      this.options.searchTimeoutMs ?? SEARCH_TIMEOUT_MS,
    )

    const requestText = async (target: string): Promise<string | null | undefined> => {
      try {
        return await session.copyAction.request(null, {
          target,
          timeoutMs: ANSWER_TIMEOUT_MS,
        })
      } catch {
        return undefined
      }
    }

    const saveText = async (text: string): Promise<boolean> => {
      try {
        await options.onReceive(text)
        return true
      } catch {
        return false
      }
    }

    session.room.onPeerJoin(async (peer) => {
      clearTimeout(searchTimer)
      const text = await requestText(peer.peerId)
      if (text === undefined) {
        session.fail('disconnected')
        return
      }
      if (text === null) {
        session.fail('declined')
        return
      }

      const isSaved = await saveText(text)
      try {
        await session.confirmAction.request(isSaved, { target: peer.peerId })
      } catch {
        // The sender leaves as soon as it knows, often before its reply arrives.
      }
      session.finish(isSaved)
    })

    try {
      await session.run(options.signal)
    } finally {
      clearTimeout(searchTimer)
    }
  }
}
