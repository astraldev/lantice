import { range, shuffle, sortBy } from 'es-toolkit'

import { ENGLISH } from '#shared/data/languages'
import type { LanguageCatalogEntry } from '#shared/data/languages'
import type { PlayableSentence, PlayableText, WordIndex } from '#shared/types/corpus'
import type { PracticeWord } from '#shared/types/word'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer'
import { formatWordKey } from '#shared/utils/word-key'

interface RoundSizes {
  /** Maximum number of words. */
  wordCount: number
  /** Maximum number of sentences. */
  sentenceCount: number
  /** Maximum number of sentences for each word. */
  sentencesPerWord: number
  /** Words to type before a word whose only sentence comes back. */
  wordsBefore: number
  /** Words to type after it. */
  wordsAfter: number
}

interface WordRoundOptions {
  /** Words to practice, in the order to pick them. */
  words: Pick<PracticeWord, 'word' | 'gloss' | 'sourceSentence'>[]
  /** Language of the words. */
  language: LanguageCatalogEntry
  /** Story words of the language, with sentences that use them. */
  index: WordIndex
  sizes: RoundSizes
}

/** The word that a sentence of a round asks for, with its key in the text. */
export function findPracticedWord(
  sentence: Pick<PlayableSentence, 'index' | 'tokens' | 'gap'> | undefined,
) {
  if (!sentence?.gap) {
    return undefined
  }
  const { wordIndex } = sentence.gap
  const token = sentence.tokens[wordIndex]
  return token && { key: formatWordKey(sentence.index, wordIndex), text: token.text }
}

/**
 * Make a round of story sentences to type the words in. The words take turns, and the rest of a
 * sentence is filled in. A word with only one sentence gets it twice, the second time with the
 * words around it to type. Words that no story uses are left out, and so are words whose only
 * sentence is taken by another word, which wait for a later round.
 */
export function buildWordRound(options: WordRoundOptions): PlayableText {
  const { language, index, sizes } = options
  const { code, dir } = language
  const tokenizer = new SentenceTokenizer({ language: code })
  const readKey = (word: string) => word.toLocaleLowerCase(code)
  const entries = new Map(index.words.map((entry) => [readKey(entry.word), entry]))

  /** Sentences taken by a word. Asked for another word, they would show the answer to it. */
  const usedTexts = new Set<string>()

  function countWord(text: string, key: string): number {
    return tokenizer.tokenize(text).filter((token) => readKey(token.text) === key).length
  }

  function buildSentences(item: WordRoundOptions['words'][number]): PlayableSentence[] {
    const key = readKey(item.word)
    const examples = (entries.get(key)?.examples ?? [])
      .flatMap((position) => index.sentences[position] ?? [])
      .filter((example) => !usedTexts.has(example.target))
    // Two kinds of sentence come last: one with the word twice, because it shows the answer, and
    // the one the word was missed in, because the person may remember it. A word missed while
    // typing English was saved with the target text.
    const sentences = sortBy(shuffle(examples), [
      (example) => countWord(example.target, key) > 1,
      (example) => [example.source, example.target].includes(item.sourceSentence),
    ]).flatMap((example) => {
      const tokens = tokenizer
        .tokenize(example.target)
        .map((token) =>
          readKey(token.text) === key && item.gloss ? { ...token, gloss: item.gloss } : token,
        )
      const wordIndex = tokens.findIndex((token) => readKey(token.text) === key)
      return wordIndex < 0
        ? []
        : {
            index: 0,
            sourceText: example.source,
            targetText: example.target,
            tokens,
            practiceTokens: tokens,
            gap: { start: wordIndex, end: wordIndex + 1, wordIndex },
          }
    })

    const [only] = sentences
    if (!only || sentences.length > 1) {
      return sentences.slice(0, sizes.sentencesPerWord)
    }
    const { wordIndex } = only.gap
    const widerGap = {
      start: Math.max(0, wordIndex - sizes.wordsBefore),
      end: Math.min(only.tokens.length, wordIndex + sizes.wordsAfter + 1),
      wordIndex,
    }
    return [only, { ...only, gap: widerGap }]
  }

  const wordSentences: PlayableSentence[][] = []
  for (const item of options.words) {
    if (wordSentences.length === sizes.wordCount) {
      break
    }
    const own = buildSentences(item)
    if (own.length > 0) {
      wordSentences.push(own)
      for (const sentence of own) {
        usedTexts.add(sentence.targetText)
      }
    }
  }
  // The words with the most sentences start, or their last sentences would follow each other.
  wordSentences.sort((first, second) => second.length - first.length)
  const sentences = range(sizes.sentencesPerWord)
    .flatMap((turn) => wordSentences.flatMap((own) => own[turn] ?? []))
    .slice(0, sizes.sentenceCount)
    .map((sentence, position) => ({ ...sentence, index: position }))

  return {
    language: code,
    read: { language: ENGLISH.code, dir: ENGLISH.dir },
    typed: { language: code, dir },
    sentences,
  }
}
