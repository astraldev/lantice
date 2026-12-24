interface WordWindowOptions {
  /** Position of the word being typed. */
  active: number
  /** Words in the sentence. */
  length: number
  /** Show every word before the active one. */
  showsEarlier: boolean
  /** Words shown before and after the active one. */
  window: { before: number; after: number }
}

/** Positions of the words to show, from `start` up to but not including `end`. */
export function readWordWindow(options: WordWindowOptions) {
  const start = options.showsEarlier ? 0 : Math.max(0, options.active - options.window.before)
  return { start, end: Math.min(options.active + 1 + options.window.after, options.length) }
}
