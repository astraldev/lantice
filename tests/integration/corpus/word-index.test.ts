import { describe, expect, it } from 'vitest'

import { buildWordIndex } from '#scripts/corpus/output/word-index.ts'
import { buildStory } from '#scripts/corpus/stories/build-story.ts'

const details = {
  language: 'fr',
  level: 'A1' as const,
  title: 'Marie',
  sourceTitle: 'Marie',
  summary: '',
  source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
}
const story = buildStory({
  ...details,
  id: 'fr-story',
  pairs: [
    { sourceText: 'The cat is Marie.', targetText: 'Le chat est Marie.' },
    { sourceText: 'In summer, the cat sleeps.', targetText: "L'été, le chat dort." },
  ],
})
if (!story) {
  throw new Error('The fixture must build')
}
const index = buildWordIndex([story], 'fr')

describe('buildWordIndex', () => {
  it('lists each word once in order, without names or sentence-start capitals', () => {
    expect(index.words.map((entry) => entry.word)).toEqual([
      'chat',
      'dort',
      'est',
      'été',
      'le',
    ])
  })

  it('files accented words under the plain letter', () => {
    expect(index.words.find((entry) => entry.word === 'été')?.letter).toBe('E')
  })

  it('keeps every sentence of a word, up to five', () => {
    const lines = ['Un.', 'Deux.', 'Trois.', 'Quatre.', 'Cinq.', 'Six.'].map((start) => ({
      sourceText: `${start} A cat.`,
      targetText: `${start} Un chat.`,
    }))
    const long = buildStory({ ...details, id: 'fr-long', pairs: lines })
    const { words } = buildWordIndex(long ? [long] : [], 'fr')
    expect(words.find((entry) => entry.word === 'chat')?.examples).toHaveLength(5)
  })

  it('links every word to a sentence that contains it', () => {
    for (const entry of index.words) {
      const sentence = index.sentences[entry.examples[0] ?? -1]
      expect(sentence?.target.toLowerCase()).toContain(entry.word.toLowerCase())
    }
  })
})
