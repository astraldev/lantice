import { uniq } from 'es-toolkit'

const ARABIC_MARKS = /[\u064B-\u0652\u0670\u0640]/gu
/** In NFC, only the stress of a Russian word is a separate mark. `é` is one letter. */
const STRESS_MARK = /\u0301/gu
const ARABIC_ARTICLE = /^ال(?=.{3})/u

/**
 * Write a word the way dictionaries title it: straight apostrophes, and no Arabic
 * vowel marks or Russian stress marks.
 */
export function normalizeSpelling(word: string): string {
  return word
    .normalize('NFC')
    .replaceAll('\u2019', "'")
    .replace(ARABIC_MARKS, '')
    .replace(STRESS_MARK, '')
}

/** List spellings to try for a word as it appears in a story, most likely first. */
export function listSpellings(word: string, language: string): string[] {
  const written = normalizeSpelling(word)
  const lowercase = written.toLocaleLowerCase(language)
  if (language === 'ar') {
    return uniq([written.replace(ARABIC_ARTICLE, ''), written])
  }
  // German capitalizes nouns. Elsewhere a capital usually only marks the start of a sentence.
  return uniq(language === 'de' ? [written, lowercase] : [lowercase, written])
}
