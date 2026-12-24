import type { TargetWordToken } from '../../types/corpus.ts'

/** Opens a quote, bracket, or question, so it belongs to the word after it. */
const OPENING_PUNCT = /[«“„‘‚"¿¡([「『（]/u
/** Written with a space after it, even in front of a word. */
const SPACED_OPENING = /^[«—–]$/u
const HYPHEN = /^[-\u2010\u2011]$/u

/** Collects the words of a sentence and gives each its share of the punctuation. */
export class TokenList {
  private readonly tokens: TargetWordToken[] = []
  private readonly hasSpaces: boolean
  /** Punctuation that already belongs to the next word. */
  private leading = ''
  /** Punctuation whose side is not known yet. */
  private pending = ''
  /** The last piece ended right where the next one starts. */
  private touchesWord = false

  constructor(options: { hasSpaces: boolean }) {
    this.hasSpaces = options.hasSpaces
  }

  /** Word that a new piece would continue, when nothing separates them. */
  get openWord(): string {
    return this.touchesWord && !this.pending ? (this.tokens.at(-1)?.text ?? '') : ''
  }

  addPunct(text: string) {
    this.pending += text
  }

  addSpace() {
    if (this.hasSpaces) {
      this.settlePending()
      this.touchesWord = false
    }
  }

  /** Add a word, or lengthen the last one when a hyphen joins them. */
  addWord(token: Pick<TargetWordToken, 'text' | 'leadingPunct'>) {
    const previous = this.tokens.at(-1)
    if (previous && this.touchesWord && this.hasSpaces && HYPHEN.test(this.pending)) {
      previous.text += this.pending + (token.leadingPunct ?? '') + token.text
      this.pending = ''
      return
    }

    if (previous && this.touchesWord) {
      const opening = this.pending.search(OPENING_PUNCT)
      const end = opening < 0 ? this.pending.length : opening
      this.appendTo(previous, this.pending.slice(0, end))
      this.pending = this.pending.slice(end)
    }
    const leadingPunct = this.leading + this.pending + (token.leadingPunct ?? '')
    this.tokens.push({
      index: this.tokens.length,
      text: token.text,
      leadingPunct,
    })
    this.leading = ''
    this.pending = ''
    this.touchesWord = true
  }

  /** Lengthen the last word. */
  extendWord(text: string) {
    const last = this.tokens.at(-1)
    if (last) {
      last.text += text
    }
  }

  finish(): TargetWordToken[] {
    this.settlePending()
    const last = this.tokens.at(-1)
    if (last && this.leading) {
      this.appendTo(last, this.withSpace(this.leading.trim()))
    }
    // Empty fields are left out to keep story files small.
    return this.tokens.map(({ index, text, leadingPunct, trailingPunct }) => ({
      index,
      text,
      ...(leadingPunct && { leadingPunct }),
      ...(trailingPunct && { trailingPunct }),
    }))
  }

  /** Give punctuation that no word follows directly to one side. */
  private settlePending() {
    const punct = this.pending
    const previous = this.tokens.at(-1)
    this.pending = ''
    if (!punct) {
      return
    }
    if (previous && this.touchesWord) {
      this.appendTo(previous, punct)
    } else if (previous && !(punct.length === 1 && OPENING_PUNCT.test(punct))) {
      this.appendTo(previous, this.withSpace(punct))
    } else {
      this.leading += SPACED_OPENING.test(punct) ? `${punct} ` : punct
    }
  }

  private withSpace(punct: string): string {
    return this.hasSpaces && !/^[,.]/.test(punct) ? ` ${punct}` : punct
  }

  private appendTo(token: TargetWordToken, punct: string) {
    token.trailingPunct = (token.trailingPunct ?? '') + punct
  }
}
