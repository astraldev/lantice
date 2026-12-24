interface WordWindowOptions {
  /** Position of the word being typed. */
  active: number
  /** Words of the sentence. */
  words: string[]
  /** Show every word before the active one. */
  showsEarlier: boolean
  window: {
    /** Words shown before the active one. */
    before: number
    /** Words shown after the active one. */
    after: number
    /** Widest sentence shown whole, in letters. */
    wholeWidth: number
    /** Width of the button that stands in for the earlier words, in letters. */
    buttonWidth: number
  }
}

/** Letters that the padding of a word box and the gap after it take the place of. */
const BOX_LETTERS = 3

/** Positions of the words to show, from `start` up to but not including `end`. */
export function readWordWindow(options: WordWindowOptions) {
  const { active, words, window } = options
  if (measureWidth(words) <= window.wholeWidth) {
    return { start: 0, end: words.length }
  }
  const start = Math.max(0, active - window.before)
  // Hiding words that take less room than the button would only make the line longer.
  const isWorthHiding = measureWidth(words.slice(0, start)) > window.buttonWidth
  return {
    start: options.showsEarlier || !isWorthHiding ? 0 : start,
    end: Math.min(active + 1 + window.after, words.length),
  }
}

function measureWidth(words: string[]): number {
  return words.reduce((sum, word) => sum + word.length + BOX_LETTERS, 0)
}
