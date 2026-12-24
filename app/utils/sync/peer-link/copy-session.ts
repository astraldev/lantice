import { DeviceLinkError } from '../device-link'
import type { DeviceLinkFailure } from '../device-link'
import { PrivateRoom } from './private-room'
import type { Question } from './private-room'

/** What the receiver reports once the text is saved. */
export const SAVED = 'saved'
/** The sending device and the receiving one. */
const DEVICES_PER_COPY = 2

/** One copy between two devices, from entering the room to leaving it. */
export class CopySession {
  protected readonly room: PrivateRoom
  /** Asks for the text. The answer is `null` when the sender declines. */
  protected readonly copyQuestion: Question
  /** Tells the sender `SAVED`, or anything else when the text was not saved. */
  protected readonly savedQuestion: Question
  private readonly outcome = Promise.withResolvers<void>()

  constructor(code: string, relayUrl: string) {
    this.room = new PrivateRoom({ secret: code, relayUrl, maxDevices: DEVICES_PER_COPY })
    this.copyQuestion = this.room.createQuestion('copy')
    this.savedQuestion = this.room.createQuestion('confirm')
    this.room.onFailure((reason) => this.fail(reason))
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

  protected fail(reason: DeviceLinkFailure): void {
    this.outcome.reject(new DeviceLinkError(reason))
  }

  protected finish(result: string): void {
    if (result === SAVED) {
      this.outcome.resolve()
    } else {
      this.fail('not_saved')
    }
  }
}
