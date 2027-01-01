import { useMemoize } from '@vueuse/core'
import { defineStore } from 'pinia'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableText, TargetWordToken } from '#shared/types/corpus'
import type { DictionaryEntry } from '#shared/types/dictionary'
import type { PracticeWord, TextWord } from '#shared/types/word'
import { findLanguageRules } from '#shared/utils/tokenizer/language-rules'
import { readWordIndex } from '#shared/utils/word-key'

function isStopWord(word: string, language: string): boolean {
  return findLanguageRules(language).stopWords.has(word.toLocaleLowerCase(language))
}

/**
 * Find the word of the sentence that the story file names as the translation of an English word.
 * A word with no link gets none, because a guess pairs words that do not translate each other.
 */
function findPracticedToken(
  english: Omit<TextWord, 'gloss'>,
  text: PlayableText,
): TargetWordToken | undefined {
  const sentence = text.sentences[english.sentenceIndex]
  if (!sentence || isStopWord(english.word, ENGLISH.code)) {
    return undefined
  }
  const [link] = sentence.tokens[readWordIndex(english.key)]?.ext?.translates ?? []
  return link && sentence.practiceTokens.find((token) => token.text === link.words)
}

/**
 * Describe a missed word for practice. For an English word, that is the word it translates.
 */
function findPracticeWord(missed: TextWord, text: PlayableText): PracticeWord | undefined {
  const { language } = text
  const sentence = text.sentences[missed.sentenceIndex]
  if (!sentence) {
    return undefined
  }
  if (text.typed.language === language) {
    const { word, gloss } = missed
    return { language, word, gloss, sourceSentence: sentence.sourceText }
  }
  const token = findPracticedToken(missed, text)
  return (
    token && {
      language,
      word: token.text,
      gloss: missed.word,
      sourceSentence: sentence.targetText,
    }
  )
}

/** Looks up what words mean, and which word of a sentence an English word translates. */
export const useMeaningsStore = defineStore('meanings', () => {
  /** Requests each word once per visit, and no numbers. A failed request can be repeated. */
  const fetchMeanings = useMemoize(
    async (word: string, language: string): Promise<DictionaryEntry[]> => {
      if (!/\p{L}/u.test(word)) {
        return []
      }
      try {
        return await $fetch(`/api/dictionary/${language}`, { query: { word } })
      } catch (error) {
        fetchMeanings.delete(word, language)
        throw error
      }
    },
  )

  return { fetchMeanings, findPracticedToken, findPracticeWord }
})
