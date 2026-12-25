import { describe, expect, it } from 'vitest'
import type { DictionaryEntry } from '~~/shared/types/dictionary'

import { SkippedWordFinder } from '~/utils/practice/skipped-word-finder'

/** Definitions of each word, by language. */
const DICTIONARY: Record<
  string,
  Record<string, Pick<DictionaryEntry, 'word' | 'definitions'>[]>
> = {
  en: { feels: [{ word: 'feel', definitions: ['To sense.'] }] },
  fr: {
    Mon: [{ word: 'mon', definitions: ['my'] }],
    cœur: [{ word: 'cœur', definitions: ['heart (organ)', 'core'] }],
    ressent: [{ word: 'ressentir', definitions: ['to feel, to experience'] }],
    choses: [{ word: 'chose', definitions: ['thing'] }],
  },
}

const asked: string[] = []
const finder = new SkippedWordFinder(async (word, language) => {
  asked.push(`${language}:${word}`)
  const entries = DICTIONARY[language]?.[word] ?? []
  return entries.map((entry) => ({ ...entry, partOfSpeech: 'noun', sourceUrl: '' }))
})

const tokens = ['Mon', 'cœur', 'ressent', 'beaucoup', 'de', 'choses'].map((text, index) => ({
  index,
  text,
}))

describe('SkippedWordFinder', () => {
  it('finds the word whose meaning is the skipped English word', async () => {
    await expect(finder.find({ english: 'heart', tokens, language: 'fr' })).resolves.toEqual({
      word: 'cœur',
      gloss: 'heart',
    })
  })

  it('matches the base form of the English word', async () => {
    await expect(finder.find({ english: 'feels', tokens, language: 'fr' })).resolves.toEqual({
      word: 'ressent',
      gloss: 'feels',
    })
  })

  it('takes a meaning stored in the story before asking the dictionary', async () => {
    asked.length = 0
    const glossed = [{ index: 0, text: 'chat', gloss: 'cat' }]

    await expect(
      finder.find({ english: 'cat', tokens: glossed, language: 'fr' }),
    ).resolves.toEqual({ word: 'chat', gloss: 'cat' })
    expect(asked).toEqual([])
  })

  it('finds nothing for a word no meaning names, and skips small words', async () => {
    asked.length = 0

    await expect(
      finder.find({ english: 'the', tokens, language: 'fr' }),
    ).resolves.toBeUndefined()
    expect(asked).not.toContain('fr:de')
  })
})
