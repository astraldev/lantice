import { secondsToMilliseconds } from 'date-fns'

import type {
  ConnectOptions,
  DeviceConnection,
  DeviceLink,
  ReceiveOptions,
  ShareOptions,
} from '~/utils/sync/device-link'

import { PairedConnection } from './paired-connection'
import { ReceiveSession } from './session/receive-session'
import { ShareSession } from './session/share-session'

interface PeerLinkOptions {
  /** WebSocket URL of the relay, through which the devices find each other. */
  relayUrl: string
  /** Time to look for the other device. @default 30000 */
  searchTimeoutMs?: number
}

/** A device link over an encrypted WebRTC connection between the two browsers. */
export class PeerLink implements DeviceLink {
  private readonly relayUrl: string
  private readonly searchTimeoutMs: number

  constructor(options: PeerLinkOptions) {
    this.relayUrl = options.relayUrl
    this.searchTimeoutMs = options.searchTimeoutMs ?? secondsToMilliseconds(30)
  }

  async share(options: ShareOptions): Promise<void> {
    await new ShareSession(options, this.relayUrl).run(options.signal)
  }

  async receive(options: ReceiveOptions): Promise<void> {
    const { relayUrl, searchTimeoutMs } = this
    await new ReceiveSession(options, { relayUrl, searchTimeoutMs }).run(options.signal)
  }

  connect(options: ConnectOptions): DeviceConnection {
    return new PairedConnection(options, this.relayUrl)
  }
}
