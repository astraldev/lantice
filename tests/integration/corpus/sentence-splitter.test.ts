import { describe, expect, it } from 'vitest'

import { buildStory } from '#scripts/corpus/stories/build-story.ts'
import { SentenceSplitter } from '#scripts/corpus/stories/sentence-splitter.ts'

function splitPair(sourceText: string, targetText: string, language = 'fr') {
  const story = buildStory({
    id: 'story',
    language,
    level: 'A1',
    title: 'Le chat',
    sourceTitle: 'The cat',
    summary: '',
    source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
    pairs: [{ sourceText, targetText }],
  })
  if (!story) {
    throw new Error('The fixture must build')
  }
  return new SentenceSplitter(30).split(story).sentences
}

describe('sentence splitter', () => {
  it('splits a long line into parts that pair each sentence with its translation', () => {
    const parts = splitPair(
      'The cat sleeps on the mat. The dog runs in the garden.',
      'Le chat dort sur le tapis. Le chien court dans le jardin.',
    )
    expect(parts.map((part) => [part.index, part.sourceText, part.targetText])).toEqual([
      [0, 'The cat sleeps on the mat.', 'Le chat dort sur le tapis.'],
      [1, 'The dog runs in the garden.', 'Le chien court dans le jardin.'],
    ])
    expect(parts[1]?.tokens.map((token) => [token.index, token.text])).toEqual([
      [0, 'Le'],
      [1, 'chien'],
      [2, 'court'],
      [3, 'dans'],
      [4, 'le'],
      [5, 'jardin'],
    ])
  })

  it('keeps short sentences together within the limit', () => {
    const parts = splitPair(
      'I sing. You dance. We run far away.',
      'Je chante. Tu danses. Nous courons loin.',
    )
    expect(parts.map((part) => part.sourceText)).toEqual([
      'I sing. You dance.',
      'We run far away.',
    ])
  })

  it('adds no space between sentences of a language written without them', () => {
    const parts = splitPair(
      'I sing. You dance. We run far away.',
      '私は歌う。あなたは踊る。私たちは遠くへ走る。',
      'ja',
    )
    expect(parts.map((part) => part.targetText)).toEqual([
      '私は歌う。あなたは踊る。',
      '私たちは遠くへ走る。',
    ])
  })

  it('joins a sentence that the translation leaves out to its neighbour', () => {
    const parts = splitPair(
      'Tom sleeps on the mat. Ana runs in the big garden. Then they stop.',
      'Tom dort sur le tapis. Ana court dans le grand jardin.',
    )
    expect(parts.map((part) => [part.sourceText, part.targetText])).toEqual([
      ['Tom sleeps on the mat.', 'Tom dort sur le tapis.'],
      ['Ana runs in the big garden. Then they stop.', 'Ana court dans le grand jardin.'],
    ])
  })

  it('keeps a quote in one part', () => {
    const parts = splitPair(
      'Ana shouted, "Stop! Stop!" Tom ran home fast.',
      'Ana a crié « Stop, stop ! » Tom a couru vite.',
    )
    expect(parts.map((part) => [part.sourceText, part.targetText])).toEqual([
      ['Ana shouted, "Stop! Stop!"', 'Ana a crié « Stop, stop ! »'],
      ['Tom ran home fast.', 'Tom a couru vite.'],
    ])
  })

  it('leaves a closing German quote at the end of its sentence', () => {
    const parts = splitPair(
      'Ana asked, "Will you come with me?" Tom ran home fast.',
      'Ana fragte: „Kommst du mit mir?“ Tom rannte schnell heim.',
      'de',
    )
    expect(parts.map((part) => part.targetText)).toEqual([
      'Ana fragte: „Kommst du mit mir?“',
      'Tom rannte schnell heim.',
    ])
  })

  it('leaves both marks of a nested quote at the end of their sentence', () => {
    const parts = splitPair(
      'Ana said, "He shouted, \'Stop!\'" Tom ran home fast.',
      'Ana sagte: „Er rief: ‚Halt!‘“ Tom rannte schnell heim.',
      'de',
    )
    expect(parts.map((part) => part.targetText)).toEqual([
      'Ana sagte: „Er rief: ‚Halt!‘“',
      'Tom rannte schnell heim.',
    ])
  })

  it('keeps a line whole when the two languages have different sentence counts', () => {
    const parts = splitPair(
      'The cat sleeps on the mat. The dog runs in the garden.',
      'Le chat dort sur le tapis, et le chien court dans le jardin.',
    )
    expect(parts).toHaveLength(1)
  })
})
