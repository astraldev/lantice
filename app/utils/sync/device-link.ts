/** Why a copy between two devices stopped. */
export type DeviceLinkFailure =
  | 'not_found'
  | 'busy'
  | 'unreachable'
  | 'declined'
  | 'disconnected'
  | 'not_saved'

/** Raised by every `DeviceLink` when a copy does not finish. */
export class DeviceLinkError extends Error {
  override name = 'DeviceLinkError'

  constructor(readonly reason: DeviceLinkFailure) {
    super(`Device link failed: ${reason}`)
  }
}

interface CopyOptions {
  /** Code shown on the sending device. */
  code: string
  /** Stops the copy and leaves. */
  signal: AbortSignal
}

export interface ShareOptions extends CopyOptions {
  /** Called when the other device asks. Resolve with the text to copy, or `null` to decline. */
  onRequest: () => Promise<string | null>
}

export interface ReceiveOptions extends CopyOptions {
  /** Called with the copied text. Reject when it cannot be saved. */
  onReceive: (text: string) => Promise<void>
}

/** Copies text between two devices that know the same code. */
export interface DeviceLink {
  /** Wait for the other device. Resolves once it has saved the text. */
  share: (options: ShareOptions) => Promise<void>
  /** Find the device showing the code and ask for its text. Resolves once it is saved here. */
  receive: (options: ReceiveOptions) => Promise<void>
}
