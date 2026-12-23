import { describe, expect, it } from 'vitest'

import { buildWordIndex } from '../../scripts/wordIndex'
import { SAMPLE_FRENCH_STORY } from '../../shared/data/sampleFrenchStory'

const index = buildWordIndex([SAMPLE_FRENCH_STORY], 'fr')
const words = index.words.map((entry) => entry.word)

describe('buildWordIndex', () => {
  it('lists each word once in alphabetical order', () => {
    expect(new Set(words).size).toBe(words.length)
    expect(words).toEqual(words.toSorted(new Intl.Collator('fr').compare))
  })

  it('lowercases words that only start a sentence', () => {
    expect(words).toContain('le')
    expect(words).not.toContain('Le')
  })

  it('files accented words under the plain letter', () => {
    const accented = index.words.filter((entry) => /^[éèêàâ]/u.test(entry.word))
    expect(accented.every((entry) => /^[EA]$/.test(entry.letter))).toBe(true)
  })

  it('links every word to a sentence that contains it', () => {
    for (const entry of index.words) {
      const sentence = index.sentences[entry.examples[0] ?? -1]
      expect(sentence?.target.toLowerCase()).toContain(entry.word.toLowerCase())
    }
  })
})
