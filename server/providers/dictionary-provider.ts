import type { DictionaryEntry } from '#shared/types/dictionary'

/** Dictionary form that an inflected word belongs to, such as `être` for `suis`. */
export interface BaseForm {
  word: string
  /** Grammatical category of the inflected word. */
  partOfSpeech: string
}

/** What a dictionary knows about one spelling. */
export interface DictionaryPage {
  /** Meanings, leaving out bare references to another form. */
  entries: DictionaryEntry[]
  /** Forms this spelling is inflected from. `suis` has two: `être` and `suivre`. */
  baseForms: BaseForm[]
}

/** Service that explains words in English. */
export interface DictionaryProvider {
  /** Look up one exact spelling. An unknown word has no entries. */
  find: (word: string, language: string) => Promise<DictionaryPage>
}
