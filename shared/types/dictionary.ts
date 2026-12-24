/** Meanings that share one part of speech. */
export interface DictionaryEntry {
  /** Dictionary headword, which can be the base form of the word looked up. */
  word: string
  /** Grammatical category, such as `noun`. */
  partOfSpeech: string
  /** Short English definitions in plain text. */
  definitions: string[]
  /** Page to credit. */
  sourceUrl: string
}
