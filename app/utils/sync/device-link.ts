/** Why a copy between two devices stopped. */
export type DeviceLinkFailure =
  | 'not_found'
  | 'busy'
  | 'unreachable'
  | 'declined'
  | 'disconnected'
  | 'not_saved'

interface CopyOptions {
  /** Code shown on the sending device. */
  code: string
  /** Cancels the copy. */
  signal: AbortSignal
}

export interface ShareOptions extends CopyOptions {
  /** Called when the other device asks for the text. Return `null` to decline. */
  onRequest: () => Promise<string | null>
}

export interface ReceiveOptions extends CopyOptions {
  /** Called with the copied text. Throw when it cannot be saved. */
  onReceive: (text: string) => Promise<void>
}

export interface ConnectOptions {
  /** Long secret that paired devices share. */
  secret: string
  /** Ends the connection. */
  signal: AbortSignal
  /** Read the text for a device that just connected. */
  readText: () => Promise<string>
  /** Called with text from another device. */
  onText: (text: string) => Promise<void>
  /** Called when a device connects or leaves. */
  onDevicesChange: () => void
}

/** Open connection between paired devices. */
export interface DeviceConnection {
  /** Other devices connected right now. */
  readonly deviceCount: number
  /** Send text to all of them. */
  send: (text: string) => Promise<void>
}

/** Sends text between two devices. The server cannot read it. */
export interface DeviceLink {
  /** Wait for the other device. Resolves once it has saved the text. */
  share: (options: ShareOptions) => Promise<void>
  /** Find the device showing the code and ask for its text. Resolves once it is saved here. */
  receive: (options: ReceiveOptions) => Promise<void>
  /** Stay connected to every device with the same secret, finding new ones as they appear. */
  connect: (options: ConnectOptions) => DeviceConnection
}

/** Thrown when a copy between two devices does not finish. */
export class DeviceLinkError extends Error {
  override name = 'DeviceLinkError'

  constructor(readonly reason: DeviceLinkFailure) {
    super(`Device link failed: ${reason}`)
  }
}
