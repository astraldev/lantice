import { DeviceLinkError } from '~/utils/sync/device-link'
import type { DeviceLinkFailure } from '~/utils/sync/device-link'
import { PrivateRoom } from '~/utils/sync/peer-link/private-room'
import type { Question } from '~/utils/sync/peer-link/private-room'

/** Answer of the receiver after it saved the text. */
export const SAVED = 'saved'

/** One copy between two devices, from entering the room to leaving it. */
export class CopySession {
  protected readonly room: PrivateRoom
  /** Asks for the text. The answer is `null` when the sender declines. */
  protected readonly copyQuestion: Question
  /** Answered with `SAVED`, or with any other text when saving failed. */
  protected readonly savedQuestion: Question
  private readonly outcome = Promise.withResolvers<void>()

  constructor(code: string, relayUrl: string) {
    this.room = new PrivateRoom({ secret: code, relayUrl, maxDevices: 2 })
    this.copyQuestion = this.room.createQuestion('copy')
    this.savedQuestion = this.room.createQuestion('confirm')
    this.room.onFailure((reason) => this.fail(reason))
  }

  /** Resolves once the text is saved. Always leaves the room at the end. */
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
