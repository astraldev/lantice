// The only file that knows the package. Replace what is in here to swap it.
import { joinRoom } from '@trystero-p2p/ws-relay'
import type { Room, RoomErrorCode } from '@trystero-p2p/ws-relay'

import type { DeviceLinkFailure } from '../device-link'

interface PrivateRoomOptions {
  /** What the devices in the room know and nobody else does. */
  secret: string
  /** WebSocket address of the server that introduces the devices. */
  relayUrl: string
  /** Most devices let in. Unlimited when left out. */
  maxDevices?: number
}

/** Text sent to devices without waiting for an answer. */
export interface TextChannel {
  /** Send to one device, or to all of them. */
  send: (text: string, deviceId?: string) => Promise<void>
}

/** Question that one device asks another. */
export interface Question {
  ask: (text: string, options: AskOptions) => Promise<string | null>
  onAsk: (answer: (text: string) => Promise<string | null>) => void
}

interface AskOptions {
  deviceId: string
  timeoutMs?: number
}

const APP_ID = 'practice-language'
/** Share of the secret that names the room. Too little to guess the rest from. */
const ROOM_NAME_SHARE = 0.4

const FAILURE_BY_ROOM_ERROR: Partial<Record<RoomErrorCode, DeviceLinkFailure>> = {
  'room-full': 'busy',
  'relay-failed': 'unreachable',
  'peer-connect-failed': 'unreachable',
}

/** Encrypted room that only devices with the same secret can enter. */
export class PrivateRoom {
  private readonly room: Room

  constructor(options: PrivateRoomOptions) {
    const { secret, relayUrl, maxDevices } = options
    this.room = joinRoom(
      {
        appId: APP_ID,
        password: secret,
        maxUsers: maxDevices,
        identity: 'none',
        relayConfig: { urls: [relayUrl] },
      },
      secret.slice(0, Math.floor(secret.length * ROOM_NAME_SHARE)),
    )
  }

  onJoin(listener: (deviceId: string) => void): void {
    this.room.onPeerJoin(({ peerId }) => listener(peerId))
  }

  onLeave(listener: (deviceId: string) => void): void {
    this.room.onPeerLeave(({ peerId }) => listener(peerId))
  }

  onFailure(listener: (reason: DeviceLinkFailure) => void): void {
    this.room.onError((error) => {
      const reason = FAILURE_BY_ROOM_ERROR[error.code]
      if (reason) {
        listener(reason)
      }
    })
  }

  openChannel(name: string, onText: (text: string) => Promise<void>): TextChannel {
    const action = this.room.makeAction<string>(name)
    action.onMessage(onText)
    return {
      async send(text, deviceId) {
        await action.send(text, { target: deviceId })
      },
    }
  }

  createQuestion(name: string): Question {
    const action = this.room.makeAction<string, string | null>(name, { kind: 'request' })
    return {
      ask: (text, { deviceId, timeoutMs }) =>
        action.request(text, { target: deviceId, timeoutMs }),
      onAsk(answer) {
        action.onRequest((text) => answer(text))
      },
    }
  }

  async leave(): Promise<void> {
    await this.room.leave()
  }
}
