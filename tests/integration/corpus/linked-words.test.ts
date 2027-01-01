import { describe, expect, it } from 'vitest'

import { buildStory } from '#scripts/corpus/stories/build-story.ts'
import { LinkedWords } from '#scripts/corpus/stories/linked-words.ts'
import { TokenPoints } from '#scripts/corpus/stories/token-points.ts'

const story = buildStory({
  id: 'fr-story',
  language: 'fr',
  level: 'A1',
  title: 'Au café',
  sourceTitle: 'At the café',
  summary: '',
  source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
  pairs: [{ sourceText: 'The Bustling café.', targetText: 'Le café Animé.' }],
})
if (!story) {
  throw new Error('The fixture must build')
}

const links = LinkedWords.parse('{"the":["le","café"],"bustling":["vif","animé"]}', 'fr')

describe('linked words', () => {
  it('names the word of the sentence that translates an English word, as written there', () => {
    expect(links.applyTo([story])[0]?.sentences[0]?.sourceExt).toEqual({
      1: { translates: [{ words: 'Animé', span: 1 }] },
    })
  })

  it('keeps a translation that a point names, and the other data on the word', () => {
    const points = TokenPoints.parse(
      '{"story":"fr-story","sentence":0,"token":1,"text":"Bustling","ext":{"alternatives":[{"words":"busy"}],"translates":[{"words":"café"}]}}',
      'en',
    )
    expect(links.applyTo(points.applyTo([story]))[0]?.sentences[0]?.sourceExt).toEqual({
      1: {
        alternatives: [{ words: 'busy', span: 1 }],
        translates: [{ words: 'café', span: 1 }],
      },
    })
  })

  it('stops on a point that names a word the sentence does not have', () => {
    const points = TokenPoints.parse(
      '{"text":"bustling","ext":{"translates":[{"words":"anime"}]}}',
      'en',
    )
    expect(() => links.applyTo(points.applyTo([story]))).toThrow('translates to "anime"')
  })

  it('leaves the stories of other languages as they are', () => {
    expect(LinkedWords.parse('{"bustling":["animé"]}', 'es').applyTo([story])).toEqual([story])
  })
})
