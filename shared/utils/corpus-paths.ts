import type { CorpusLevel } from '#shared/types/corpus.ts'

/** Public path of the folder with the stories of one level. */
export function formatLevelPath(corpusLevel: CorpusLevel): string {
  return `/corpus/${corpusLevel.language}/${corpusLevel.level.toLowerCase()}`
}

/** Public path of the word list of a language. */
export function formatWordsPath(language: string): string {
  return `/corpus/${language}/words.json`
}
