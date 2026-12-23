/** Meanings that share one part of speech. */
export interface DictionaryEntry {
  /** Dictionary headword, which can be the base form of the word looked up. */
  word: string
  /** Grammatical category, such as `Noun`. */
  partOfSpeech: string
  /** Short English definitions in plain text. */
  definitions: string[]
}

/** Dictionary lookup result for a target-language word. */
export interface DictionaryResult {
  /** Spelling that was found, or the original word when nothing was. */
  word: string
  /** Wiktionary page with the full entry. */
  sourceUrl: string
  /** Meanings grouped by headword and part of speech, base form first. Empty when the word is not listed. */
  entries: DictionaryEntry[]
}
