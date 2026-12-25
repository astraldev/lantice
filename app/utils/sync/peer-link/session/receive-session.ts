import { minutesToMilliseconds } from 'date-fns'

import type { ReceiveOptions } from '~/utils/sync/device-link'

import { CopySession, SAVED } from './copy-session'

interface ReceiveSessionOptions {
  relayUrl: string
  /** How long to look for the other device. */
  searchTimeoutMs: number
}

/** The receiving side of a copy. */
export class ReceiveSession extends CopySession {
  private readonly onReceive: ReceiveOptions['onReceive']
  private readonly searchTimer: ReturnType<typeof setTimeout>

  constructor(options: ReceiveOptions, session: ReceiveSessionOptions) {
    super(options.code, session.relayUrl)
    this.onReceive = options.onReceive
    this.searchTimer = setTimeout(() => this.fail('not_found'), session.searchTimeoutMs)
    this.room.onJoin((deviceId) => void this.copyFrom(deviceId))
  }

  override async run(signal: AbortSignal): Promise<void> {
    try {
      await super.run(signal)
    } finally {
      clearTimeout(this.searchTimer)
    }
  }

  private async copyFrom(deviceId: string): Promise<void> {
    clearTimeout(this.searchTimer)
    const text = await this.askForText(deviceId)
    if (text === undefined) {
      this.fail('disconnected')
      return
    }
    if (text === null) {
      this.fail('declined')
      return
    }

    const result = await this.save(text)
    try {
      await this.savedQuestion.ask(result, { deviceId })
    } catch {
      // The sender leaves once it knows the text is saved, so its reply may never arrive.
    }
    this.finish(result)
  }

  /** Returns `undefined` when the other device leaves without answering. */
  private async askForText(deviceId: string): Promise<string | null | undefined> {
    try {
      // The person at the other device has to accept, which takes time.
      return await this.copyQuestion.ask('', { deviceId, timeoutMs: minutesToMilliseconds(5) })
    } catch {
      return undefined
    }
  }

  private async save(text: string): Promise<string> {
    try {
      await this.onReceive(text)
      return SAVED
    } catch {
      return 'failed'
    }
  }
}
