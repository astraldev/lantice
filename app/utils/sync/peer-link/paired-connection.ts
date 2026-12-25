import type { ConnectOptions, DeviceConnection } from '~/utils/sync/device-link'

import { PrivateRoom } from './private-room'
import type { TextChannel } from './private-room'

/** A connection between paired devices that stays open. */
export class PairedConnection implements DeviceConnection {
  private readonly deviceIds = new Set<string>()
  private readonly channel: TextChannel

  constructor(options: ConnectOptions, relayUrl: string) {
    const room = new PrivateRoom({ secret: options.secret, relayUrl })
    this.channel = room.openChannel('text', options.onText)
    room.onJoin(async (deviceId) => {
      this.deviceIds.add(deviceId)
      options.onDevicesChange()
      await this.channel.send(await options.readText(), deviceId)
    })
    room.onLeave((deviceId) => {
      this.deviceIds.delete(deviceId)
      options.onDevicesChange()
    })
    options.signal.addEventListener('abort', () => void room.leave(), { once: true })
  }

  get deviceCount(): number {
    return this.deviceIds.size
  }

  async send(text: string): Promise<void> {
    if (this.deviceIds.size > 0) {
      await this.channel.send(text)
    }
  }
}
