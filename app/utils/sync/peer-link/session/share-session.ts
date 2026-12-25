import type { DeviceLinkFailure, ShareOptions } from '~/utils/sync/device-link'

import { CopySession } from './copy-session'

/** The sending side of a copy. */
export class ShareSession extends CopySession {
  private leaveReason: DeviceLinkFailure = 'disconnected'

  constructor(options: ShareOptions, relayUrl: string) {
    super(options.code, relayUrl)
    this.copyQuestion.onAsk(async () => {
      const text = await options.onRequest()
      if (text === null) {
        this.leaveReason = 'declined'
      }
      return text
    })
    this.savedQuestion.onAsk(async (result) => {
      this.finish(result)
      return null
    })
    this.room.onLeave(() => this.fail(this.leaveReason))
  }
}
