import { minutesToMilliseconds } from 'date-fns'

import type { ReceiveOptions } from '../device-link'
import { CopySession, SAVED } from './copy-session'

/** Time for the person with the other device to agree. */
const ANSWER_TIMEOUT_MS = minutesToMilliseconds(5)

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
      // The sender leaves as soon as it knows, often before its answer arrives.
    }
    this.finish(result)
  }

  /** Returns `undefined` when the other device leaves without an answer. */
  private async askForText(deviceId: string): Promise<string | null | undefined> {
    try {
      return await this.copyQuestion.ask('', { deviceId, timeoutMs: ANSWER_TIMEOUT_MS })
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
