import { describe, expect, it } from 'vitest'

import { buildWordIndex } from '#scripts/corpus/output/word-index.ts'
import { buildStory } from '#scripts/corpus/stories/build-story.ts'

const story = buildStory({
  id: 'fr-story',
  language: 'fr',
  level: 'A1',
  title: 'Marie',
  sourceTitle: 'Marie',
  summary: '',
  source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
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

  it('links every word to a sentence that contains it', () => {
    for (const entry of index.words) {
      const sentence = index.sentences[entry.examples[0] ?? -1]
      expect(sentence?.target.toLowerCase()).toContain(entry.word.toLowerCase())
    }
  })
})
