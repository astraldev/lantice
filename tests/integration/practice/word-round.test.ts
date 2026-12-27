import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { PlayableSentence, WordIndex } from '#shared/types/corpus'
import { createRepeatExtension } from '~/practice/extensions/repeat'
import { useTypingStore } from '~/practice/stores/typing'
import { buildWordRound } from '~/practice/word-round'

const SIZES = {
  wordCount: 3,
  sentenceCount: 8,
  sentencesPerWord: 3,
  wordsBefore: 3,
  wordsAfter: 2,
}

const INDEX: WordIndex = {
  sentences: [
    { source: 'The cat eats.', target: 'Le chat mange.' },
    { source: 'A cat sleeps.', target: 'Un chat dort.' },
    { source: 'My cat drinks.', target: 'Mon chat boit.' },
    { source: 'The dog eats.', target: 'Le chien mange.' },
    { source: 'A dog sleeps.', target: 'Un chien dort.' },
    { source: 'My dog drinks.', target: 'Mon chien boit.' },
    {
      source: 'In the morning my mother buys warm bread at the market.',
      target: 'Le matin ma mère achète du pain chaud au marché.',
    },
    { source: 'The milk is in the milk jug.', target: 'Le lait est dans le pot à lait.' },
    { source: 'The milk is cold.', target: 'Le lait est froid.' },
    { source: 'I like milk.', target: 'Je veux du lait.' },
    { source: 'She drinks milk.', target: 'Elle boit du lait.' },
  ],
  words: [
    { word: 'chat', letter: 'C', examples: [0, 1, 2] },
    { word: 'chien', letter: 'C', examples: [3, 4, 5] },
    { word: 'pain', letter: 'P', examples: [6] },
    { word: 'marché', letter: 'M', examples: [6] },
    { word: 'lait', letter: 'L', examples: [7, 8, 9, 10] },
    { word: 'du', letter: 'D', examples: [9, 10] },
  ],
}

function openRound(words: string[]) {
  const [language] = SUPPORTED_LANGUAGES.filter((entry) => entry.code === 'fr')
  if (!language) {
    throw new Error('French must be supported')
  }
  const round = buildWordRound({
    words: words.map((word) => ({ word, gloss: '', sourceSentence: '' })),
    language,
    index: INDEX,
    sizes: SIZES,
  })
  const typing = useTypingStore('session')
  const reported: string[] = []
  typing.open(round, {
    extensions: [
      createRepeatExtension(),
      {
        onWord: ({ word, outcome }) => reported.push(`${outcome} ${word.word}`),
      },
    ],
  })
  return { typing, reported }
}

function typeActiveWord(typing: ReturnType<typeof useTypingStore>) {
  for (const char of `${typing.core.activeToken?.text} `) {
    typing.typeChar(char)
  }
}

beforeEach(() => {
  setActivePinia(createPinia())
})

function readPracticed(sentences: PlayableSentence[] = []) {
  return sentences.map((sentence) => sentence.tokens[sentence.gap?.wordIndex ?? -1]?.text)
}

function hasWordTwiceInRow(words: unknown[]) {
  return words.some((word, position) => word === words[position + 1])
}

describe('a round of words', () => {
  it('mixes the sentences of three words, and never asks for a word twice in a row', () => {
    const { typing } = openRound(['chat', 'chien', 'pain', 'lait'])
    const words = readPracticed(typing.text?.sentences)
    const uneven = readPracticed(openRound(['pain', 'chat']).typing.text?.sentences)

    expect(words).toHaveLength(8)
    expect(new Set(words)).toEqual(new Set(['chat', 'chien', 'pain']))
    expect(hasWordTwiceInRow(words)).toBe(false)
    expect(uneven).toHaveLength(5)
    expect(hasWordTwiceInRow(uneven)).toBe(false)
  })

  it('uses a sentence for only one word, so it does not show the answer for another', () => {
    const { typing } = openRound(['pain', 'marché', 'chat'])

    expect(new Set(readPracticed(typing.text?.sentences))).toEqual(new Set(['chat', 'pain']))
  })

  it('leaves out a sentence that has the word twice when there are enough others', () => {
    // The sentences are picked at random, and every round opens in the same store.
    const sources = Array.from({ length: 20 }, () => {
      const { typing } = openRound(['lait'])
      return typing.text?.sentences.map((sentence) => sentence.sourceText) ?? []
    }).flat()

    expect(sources).toHaveLength(60)
    expect(sources).not.toContain('The milk is in the milk jug.')
  })

  it('asks for the words around it when its only sentence comes back', () => {
    const { typing, reported } = openRound(['pain'])
    typeActiveWord(typing)
    while (!typing.core.isCompleted) {
      typeActiveWord(typing)
    }

    expect(reported.slice(1)).toEqual(
      ['mère', 'achète', 'du', 'pain', 'chaud', 'au'].map((word) => `typed ${word}`),
    )
  })

  it('asks for a missed word once more at the end, and reports each word that was asked', () => {
    const { typing, reported } = openRound(['chat', 'chien'])
    const [first, second] = readPracticed(typing.text?.sentences)
    const missedSource = typing.text?.sentences[0]?.sourceText
    typing.skip()
    // The last word stays in view until a second press.
    typing.skip()
    while (!typing.core.isCompleted) {
      typeActiveWord(typing)
    }

    const sentences = typing.text?.sentences ?? []
    expect(sentences).toHaveLength(7)
    expect(sentences.at(-1)?.sourceText).toBe(missedSource)
    expect(reported).toEqual([
      `skipped ${first}`,
      ...readPracticed(sentences.slice(1)).map((word) => `typed ${word}`),
    ])
    expect(reported[1]).toBe(`typed ${second}`)
  })

  it('repeats a sentence only for the word it asks for', () => {
    const { typing } = openRound(['pain', 'du'])
    const asked = readPracticed(typing.text?.sentences)
    expect(asked).toEqual(['pain', 'du', 'pain', 'du'])
    typeActiveWord(typing)
    typeActiveWord(typing)
    while (typing.core.sentenceIndex === 2) {
      if (typing.core.activeToken?.text === 'du') {
        typing.skip()
      } else {
        typeActiveWord(typing)
      }
    }
    expect(typing.text?.sentences).toHaveLength(4)

    typing.skip()
    typing.skip()
    expect(readPracticed(typing.text?.sentences).slice(4)).toEqual(['pain', 'du'])
  })

  it('never repeats a sentence that is typed in full', () => {
    const { typing } = openRound(['chat'])
    const text = typing.text
    const sentences =
      text?.sentences.map((sentence) => ({ ...sentence, gap: undefined })) ?? []
    if (text) {
      typing.open({ ...text, sentences }, { extensions: [createRepeatExtension()] })
    }
    typing.skip()

    expect(typing.text?.sentences).toHaveLength(sentences.length)
  })

  it('goes on when its last word is missed, with another word first', () => {
    const { typing } = openRound(['chat', 'chien'])
    while (typing.core.sentenceIndex < 5) {
      typeActiveWord(typing)
    }
    for (const _ of 'chien') {
      typing.peek()
    }
    typing.typeChar(' ')

    expect(typing.core.isCompleted).toBe(false)
    expect(readPracticed(typing.text?.sentences).slice(5)).toEqual(['chien', 'chat', 'chien'])

    typing.skip()
    typing.skip()
    typing.skip()
    typing.skip()
    const words = readPracticed(typing.text?.sentences)
    expect(words.filter((word) => word === 'chien')).toHaveLength(4)
  })
})
