import { describe, expect, it } from 'vitest'

import { buildStory } from '#scripts/corpus/stories/build-story.ts'
import { orientStory } from '#shared/utils/orient-story'

const story = buildStory({
  id: 'ar-story',
  language: 'ar',
  level: 'A1',
  title: 'منزل',
  sourceTitle: 'House',
  summary: '',
  source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
  pairs: [{ sourceText: '“I’m home,” she said.', targetText: 'أنا في المنزل' }],
})
if (!story) {
  throw new Error('The fixture must build')
}

describe('orientStory', () => {
  it('keeps English on the reading side by default', () => {
    expect(orientStory(story, 'from-english')).toMatchObject({
      read: { language: 'en', dir: 'ltr' },
      typed: { language: 'ar', dir: 'rtl' },
      sentences: story.sentences.map((sentence) => ({
        ...sentence,
        practiceTokens: sentence.tokens,
      })),
    })
  })

  it('makes the English words the ones to type', () => {
    const flipped = orientStory(story, 'to-english')
    expect(flipped).toMatchObject({
      read: { language: 'ar', dir: 'rtl' },
      typed: { language: 'en', dir: 'ltr' },
      wordCount: 4,
    })
    expect(flipped.sentences[0]?.sourceText).toBe('أنا في المنزل')
    expect(flipped.sentences[0]?.tokens.map((token) => token.text)).toEqual([
      "I'm",
      'home',
      'she',
      'said',
    ])
  })

  it('puts the stored English extensions on the English words', () => {
    const sentence = story.sentences[0]
    if (!sentence) {
      throw new Error('The fixture must have a sentence')
    }
    const ext = { alternatives: [{ words: 'house', span: 1 }] }
    const withPoints = { ...story, sentences: [{ ...sentence, sourceExt: { 1: ext } }] }
    expect(orientStory(withPoints, 'to-english').sentences[0]?.tokens[1]?.ext).toEqual(ext)
    expect(
      orientStory(withPoints, 'from-english').sentences[0]?.tokens[1]?.ext,
    ).toBeUndefined()
  })
})
