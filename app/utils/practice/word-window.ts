/** Finished words shown before the active one, so a long sentence stays short. */
const WORDS_BEFORE = 3
/** Upcoming words shown after the active one. */
const WORDS_AFTER = 6

interface WordWindowOptions {
  /** Position of the word being typed. */
  active: number
  /** Words in the sentence. */
  length: number
  /** Show every word before the active one. */
  showsEarlier: boolean
}

/** Positions of the words to show, from `start` up to but not including `end`. */
export function readWordWindow({ active, length, showsEarlier }: WordWindowOptions) {
  const start = showsEarlier ? 0 : Math.max(0, active - WORDS_BEFORE)
  return { start, end: Math.min(active + 1 + WORDS_AFTER, length) }
}
