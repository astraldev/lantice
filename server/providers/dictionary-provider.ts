import type { DictionaryEntry } from '#shared/types/dictionary'

/** What a dictionary knows about one spelling. */
export interface DictionaryPage {
  /** Meanings, leaving out bare references to another form. */
  entries: DictionaryEntry[]
  /** Dictionary form of an inflected word, such as `chercher` for `cherche`. */
  baseForm: string | null
  /** Page to credit. */
  sourceUrl: string
}

/** Service that explains words in English. */
export interface DictionaryProvider {
  /** Look up one exact spelling. An unknown word has no entries. */
  find: (word: string, language: string) => Promise<DictionaryPage>
}
