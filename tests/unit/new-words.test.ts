import { describe, expect, it } from 'vitest'
import { buildStory } from '~~/scripts/corpus/build-story'
import { findNewWords } from '~~/scripts/corpus/new-words'
import type { CefrLevel } from '~~/shared/types/corpus'

function buildFrenchStory(id: string, level: CefrLevel, targetText: string) {
  const story = buildStory({
    id,
    language: 'fr',
    level,
    title: id,
    sourceTitle: id,
    summary: '',
    source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
    pairs: [{ sourceText: 'English', targetText }],
  })
  if (!story) {
    throw new Error('The fixture must build')
  }
  return story
}

describe('findNewWords', () => {
  const newWords = findNewWords(
    [
      buildFrenchStory('first', 'A0', 'Le chat dort.'),
      buildFrenchStory('second', 'A1', 'Le chien dort.'),
      buildFrenchStory('third', 'A2', 'Le lapin dort.'),
    ],
    'fr',
  )

  it('lists only the words that no earlier story used', () => {
    expect(newWords.get('first')).toEqual(['le', 'chat', 'dort'])
    expect(newWords.get('second')).toEqual(['chien'])
  })

  it('lists nothing above A1', () => {
    expect(newWords.has('third')).toBe(false)
  })
})
