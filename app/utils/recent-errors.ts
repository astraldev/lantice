interface RecentErrorsOptions {
  /** How many errors are kept. */
  count: number
  /** Longest message kept. */
  chars: number
}

/** The last errors the page hit, newest first, so a problem report can show what broke. */
export class RecentErrors {
  private readonly options: RecentErrorsOptions
  private readonly messages: string[] = []

  constructor(options: RecentErrorsOptions) {
    this.options = options
  }

  add(error: unknown) {
    const line = RecentErrors.describe(error).slice(0, this.options.chars)
    this.messages.unshift(line)
    this.messages.length = Math.min(this.messages.length, this.options.count)
  }

  list(): string[] {
    return [...this.messages]
  }

  /** The error's name and message, and the first place in the code that its stack names. */
  private static describe(error: unknown): string {
    if (!(error instanceof Error)) {
      return String(error)
    }
    const place = error.stack
      ?.split('\n')
      .find((line) => /:\d+:\d+/.test(line) && !line.includes(error.message))
      ?.trim()
    return [`${error.name}: ${error.message}`, place].filter(Boolean).join(' ')
  }
}
