import { ENGLISH } from '~~/shared/data/languages'
import type { AlignedSentence, PlayableStory } from '~~/shared/types/corpus'
import type { DictionaryEntry } from '~~/shared/types/dictionary'
import { findLanguageRules } from '~~/shared/utils/tokenizer/language-rules'

import type { TranslationSession } from '~/composables/useTranslationSession'
import type { SkippedWordEntry } from '~/utils/storage/snapshot'

export type SkippedWord = TranslationSession['skippedWords'][number]
type PracticeWord = Pick<SkippedWordEntry, 'language' | 'word' | 'gloss' | 'sourceSentence'>

// Offline, nothing is found, and the skip itself still counts.
function lookUp(word: string, language: string) {
  return $fetch<DictionaryEntry[]>(`/api/dictionary/${language}`, { query: { word } }).catch(
    () => [],
  )
}

function readWords(text: string): string[] {
  return text.toLocaleLowerCase(ENGLISH.code).split(/[^\p{L}'’-]+/u)
}

/** The word of the side being read whose dictionary meaning names the English word or its base form. */
export async function findReadWord(
  english: string,
  sentence: AlignedSentence,
  language: string,
) {
  const { stopWords } = findLanguageRules(language)
  const tokens = (sentence.readTokens ?? []).filter(
    (token) => !stopWords.has(token.text.toLocaleLowerCase(language)),
  )
  const [baseForms, ...meanings] = await Promise.all([
    lookUp(english, ENGLISH.code),
    ...tokens.map((token) => lookUp(token.text, language)),
  ])
  const forms = new Set(
    [english, ...(baseForms ?? []).map((entry) => entry.word)].flatMap(readWords),
  )
  const position = meanings.findIndex((entries) =>
    entries.some((entry) =>
      entry.definitions.some((line) => readWords(line).some((word) => forms.has(word))),
    ),
  )
  return tokens[position]
}

/** The word to practice for a skip, never an English one. */
export async function readPracticeWord(
  skipped: SkippedWord,
  story: PlayableStory,
): Promise<PracticeWord | undefined> {
  if (story.direction === 'from-english') {
    return {
      language: story.typed.language,
      word: skipped.word,
      gloss: skipped.gloss,
      sourceSentence: skipped.sentence.sourceText,
    }
  }
  const token = await findReadWord(skipped.word, skipped.sentence, story.language)
  return (
    token && {
      language: story.language,
      word: token.text,
      gloss: skipped.word,
      sourceSentence: skipped.sentence.targetText,
    }
  )
}
