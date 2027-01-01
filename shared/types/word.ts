/** A word at one place in a text. */
export interface TextWord {
  /** Key within the text, as `formatWordKey` writes it. */
  key: string
  /** Position of its sentence. */
  sentenceIndex: number
  /** Word as written in the text. */
  word: string
  /** Short English meaning, or an empty string. */
  gloss: string
}

/** How a word was finished. A `weak` word was mostly shown, and one shown in full is `skipped`. */
export type WordOutcome = 'typed' | 'weak' | 'skipped'

/** A word to practice, in the language being practiced. */
export interface PracticeWord {
  /** ISO 639-1 language code. */
  language: string
  /** Word as written in the text. */
  word: string
  /** Short English meaning, or an empty string. */
  gloss: string
  /** The sentence that was read when the word was missed. */
  sourceSentence: string
}
