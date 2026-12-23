import type { DictionaryProvider } from '~~/server/providers/dictionary-provider'

import type { DictionaryResult } from '#shared/types/dictionary'

export interface LookUpWordOptions {
  /** Dictionary to ask. */
  provider: DictionaryProvider
  /** Word as written in the story. */
  word: string
  /** ISO 639-1 language code. */
  language: string
}

const ARABIC_MARKS = /[\u064B-\u0652\u0670\u0640]/gu
const ARABIC_ARTICLE = /^ال(?=.{3})/u

/** List spellings to try for a word as it appears in a story, most likely first. */
export function listSpellings(word: string, language: string): string[] {
  const written = word.normalize('NFC')
  const lowercase = written.toLocaleLowerCase(language)
  if (language === 'ar') {
    const bare = written.replace(ARABIC_MARKS, '')
    return [...new Set([bare.replace(ARABIC_ARTICLE, ''), bare])]
  }
  // German capitalizes nouns. Elsewhere a capital usually only marks the start of a sentence.
  const spellings = language === 'de' ? [written, lowercase] : [lowercase, written]
  return [...new Set(spellings)]
}

/** Explain a word from a story, with the meanings of its base form first. */
export async function lookUpWord(options: LookUpWordOptions): Promise<DictionaryResult> {
  const { provider, word, language } = options
  let sourceUrl = ''

  for (const spelling of listSpellings(word, language)) {
    const page = await provider.find(spelling, language)
    const entries = [...page.entries]
    if (page.baseForm && page.baseForm !== spelling) {
      const basePage = await provider.find(page.baseForm, language)
      entries.unshift(...basePage.entries)
    }
    if (entries.length > 0) {
      return { word: spelling, entries, sourceUrl: page.sourceUrl }
    }
    sourceUrl = page.sourceUrl
  }
  return { word, entries: [], sourceUrl }
}
