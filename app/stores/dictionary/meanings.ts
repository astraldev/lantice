import { useMemoize } from '@vueuse/core'
import { defineStore } from 'pinia'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableText, TargetWordToken } from '#shared/types/corpus'
import type { DictionaryEntry } from '#shared/types/dictionary'
import type { PracticeWord, TextWord } from '#shared/types/word'
import { findLanguageRules } from '#shared/utils/tokenizer/language-rules'

function splitWords(text: string): string[] {
  return text.toLocaleLowerCase(ENGLISH.code).split(/[^\p{L}'’-]+/u)
}

/**
 * Find the first word whose meanings contain an English word or its base form. Returns its
 * position.
 */
function findNamedWord(
  english: { word: string; entries: DictionaryEntry[] },
  meanings: DictionaryEntry[][],
): number {
  const baseForms = english.entries.map((entry) => entry.word)
  const forms = new Set([english.word, ...baseForms].flatMap(splitWords))

  return meanings.findIndex((entries) =>
    entries
      .flatMap((entry) => entry.definitions)
      .flatMap(splitWords)
      .some((word) => forms.has(word)),
  )
}

/** Looks up what words mean, and which word of a sentence an English word translates. */
export const useMeaningsStore = defineStore('meanings', () => {
  /** Requests each word once per visit. A failed request can be repeated. */
  const fetchMeanings = useMemoize(
    async (word: string, language: string): Promise<DictionaryEntry[]> => {
      try {
        return await $fetch(`/api/dictionary/${language}`, { query: { word } })
      } catch (error) {
        fetchMeanings.delete(word, language)
        throw error
      }
    },
  )

  /**
   * Find the word of the sentence that an English word translates. Offline, nothing is found.
   */
  async function findPracticedToken(
    english: Pick<TextWord, 'word' | 'sentenceIndex'>,
    text: PlayableText,
  ): Promise<TargetWordToken | undefined> {
    const { language } = text
    const { stopWords } = findLanguageRules(language)
    const tokens = (text.sentences[english.sentenceIndex]?.practiceTokens ?? []).filter(
      (token) => !stopWords.has(token.text.toLocaleLowerCase(language)),
    )
    const [entries, meanings] = await Promise.all([
      fetchMeanings(english.word, ENGLISH.code).catch(() => []),
      Promise.all(tokens.map((token) => fetchMeanings(token.text, language).catch(() => []))),
    ])
    return tokens[findNamedWord({ word: english.word, entries }, meanings)]
  }

  /**
   * Describe a missed word for practice. For an English word, that is the word it translates.
   */
  async function findPracticeWord(
    missed: TextWord,
    text: PlayableText,
  ): Promise<PracticeWord | undefined> {
    const { language } = text
    const sentence = text.sentences[missed.sentenceIndex]
    if (!sentence) {
      return undefined
    }
    if (text.typed.language === language) {
      const { word, gloss } = missed
      return { language, word, gloss, sourceSentence: sentence.sourceText }
    }
    const token = await findPracticedToken(missed, text)
    return (
      token && {
        language,
        word: token.text,
        gloss: missed.word,
        sourceSentence: sentence.targetText,
      }
    )
  }

  return { fetchMeanings, findPracticedToken, findPracticeWord }
})
