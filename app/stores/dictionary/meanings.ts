import { useMemoize } from '@vueuse/core'
import { defineStore } from 'pinia'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableSentence, PlayableText, TargetWordToken } from '#shared/types/corpus'
import type { DictionaryEntry } from '#shared/types/dictionary'
import type { PracticeWord, TextWord } from '#shared/types/word'
import { findLanguageRules } from '#shared/utils/tokenizer/language-rules'
import { readWordIndex } from '#shared/utils/word-key'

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

function isStopWord(word: string, language: string): boolean {
  return findLanguageRules(language).stopWords.has(word.toLocaleLowerCase(language))
}

/** Find the word that the story file names as the translation of an English word. */
function findLinkedToken(
  wordKey: string,
  sentence: PlayableSentence,
): TargetWordToken | undefined {
  const [link] = sentence.tokens[readWordIndex(wordKey)]?.ext?.translates ?? []
  return sentence.practiceTokens.find((token) => token.text === link?.words)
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

  /**
   * Find the word of the sentence that an English word translates. Throws when a failed lookup
   * could have named it.
   */
  async function findPracticedToken(
    english: Omit<TextWord, 'gloss'>,
    text: PlayableText,
  ): Promise<TargetWordToken | undefined> {
    const { language } = text
    const sentence = text.sentences[english.sentenceIndex]
    if (!sentence || isStopWord(english.word, ENGLISH.code)) {
      return undefined
    }
    const linked = findLinkedToken(english.key, sentence)
    if (linked) {
      return linked
    }
    const tokens = sentence.practiceTokens.filter((token) => !isStopWord(token.text, language))
    const lookups = await Promise.allSettled([
      fetchMeanings(english.word, ENGLISH.code),
      ...tokens.map((token) => fetchMeanings(token.text, language)),
    ])
    const [entries = [], ...meanings] = lookups.map((lookup) =>
      lookup.status === 'fulfilled' ? lookup.value : [],
    )
    const position = findNamedWord({ word: english.word, entries }, meanings)

    // The lookup of the English word comes first, then one for each token. Those after the match
    // cannot change it.
    const decidingLookups = position < 0 ? lookups : lookups.slice(0, position + 1)
    const failure = decidingLookups.find((lookup) => lookup.status === 'rejected')
    if (failure) {
      throw failure.reason
    }
    return tokens[position]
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
