import { secondsToMilliseconds } from 'date-fns'

import type {
  ConnectOptions,
  DeviceConnection,
  DeviceLink,
  ReceiveOptions,
  ShareOptions,
} from '../device-link'
import { PairedConnection } from './paired-connection'
import { ReceiveSession } from './receive-session'
import { ShareSession } from './share-session'

interface PeerLinkOptions {
  /** WebSocket address of the server that introduces the devices. */
  relayUrl: string
  /** How long to look for the other device. @default 30000 */
  searchTimeoutMs?: number
}

const SEARCH_TIMEOUT_MS = secondsToMilliseconds(30)

/** Device link over an encrypted connection from one browser straight to the other. */
export class PeerLink implements DeviceLink {
  private readonly relayUrl: string
  private readonly searchTimeoutMs: number

  constructor(options: PeerLinkOptions) {
    this.relayUrl = options.relayUrl
    this.searchTimeoutMs = options.searchTimeoutMs ?? SEARCH_TIMEOUT_MS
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
