// No other file uses the package, so a replacement changes only this one.
import { joinRoom } from '@trystero-p2p/ws-relay'
import type { Room, RoomErrorCode } from '@trystero-p2p/ws-relay'

import type { DeviceLinkFailure } from '~/utils/sync/device-link'

interface PrivateRoomOptions {
  /** Secret that only the devices in the room know. */
  secret: string
  /** WebSocket URL of the relay, through which the devices find each other. */
  relayUrl: string
  /** Maximum number of devices in the room. No limit when missing. */
  maxDevices?: number
}

/** Sends text to devices without waiting for an answer. */
export interface TextChannel {
  /** Send to one device, or to all of them. */
  send: (text: string, deviceId?: string) => Promise<void>
}

/** A question to another device, with its answer. */
export interface Question {
  /** Ask one device. Rejects when it does not answer in time. */
  ask: (text: string, options: AskOptions) => Promise<string | null>
  /** Answer the question when another device asks it. */
  onAsk: (answer: (text: string) => Promise<string | null>) => void
}

interface AskOptions {
  deviceId: string
  timeoutMs?: number
}

const FAILURE_BY_ROOM_ERROR: Partial<Record<RoomErrorCode, DeviceLinkFailure>> = {
  'room-full': 'busy',
  'relay-failed': 'unreachable',
  'peer-connect-failed': 'unreachable',
}

/** An encrypted room for devices that know the same secret. */
export class PrivateRoom {
  private readonly room: Room

  constructor(options: PrivateRoomOptions) {
    const { secret, relayUrl, maxDevices } = options
    this.room = joinRoom(
      {
        appId: 'lantice',
        password: secret,
        maxUsers: maxDevices,
        identity: 'none',
        relayConfig: { urls: [relayUrl] },
      },
      // The relay sees the room name. It gets 40% of the secret, too little to guess the rest.
      secret.slice(0, Math.floor(secret.length * 0.4)),
    )
  }

  onJoin(listener: (deviceId: string) => void): void {
    this.room.onPeerJoin((peer) => listener(peer.peerId))
  }

  onLeave(listener: (deviceId: string) => void): void {
    this.room.onPeerLeave((peer) => listener(peer.peerId))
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
      ask: (text, options) =>
        action.request(text, { target: options.deviceId, timeoutMs: options.timeoutMs }),
      onAsk: (answer) => action.onRequest(answer),
    }
  }

  async leave(): Promise<void> {
    await this.room.leave()
  }
}
