import { describe, expect, it } from 'vitest'
import { buildStory } from '~~/scripts/corpus/build-story'
import { TokenPoints } from '~~/scripts/corpus/token-points'

const story = buildStory({
  id: 'fr-story',
  language: 'fr',
  level: 'A1',
  title: 'Couleurs',
  sourceTitle: 'Colours',
  summary: '',
  source: { dataset: 'Test', license: 'CC0-1.0', attributionUrl: 'https://example.com' },
  pairs: [{ sourceText: 'I like the color. I like it.', targetText: "J'aime la couleur." }],
})
if (!story) {
  throw new Error('The fixture must build')
}

function readPoints(jsonl: string) {
  return TokenPoints.parse(jsonl, 'en').applyTo([story])[0]?.sentences[0]?.sourceExt
}

describe('token points', () => {
  it('stores a point on the English word it names', () => {
    const points = readPoints(
      '{"story":"fr-story","sentence":0,"token":1,"text":"like","ext":{"alternatives":[{"words":"love","reason":"Close enough"}]}}',
    )
    expect(points).toEqual({
      1: { alternatives: [{ words: 'love', reason: 'Close enough', span: 1 }] },
    })
  })

  it('stores a shared line at every place its words appear', () => {
    const points = readPoints(
      '{"text":"like it","ext":{"alternatives":[{"words":"love it"}]}}',
    )
    expect(points).toEqual({ 5: { alternatives: [{ words: 'love it', span: 2 }] } })
    expect(readPoints('{"text":"color","ext":{"alternatives":[{"words":"colour"}]}}')).toEqual(
      { 3: { alternatives: [{ words: 'colour', span: 1 }] } },
    )
  })

  it('stops on words that are not where the point says', () => {
    expect(() =>
      readPoints(
        '{"story":"fr-story","sentence":0,"token":2,"text":"like","ext":{"alternatives":[{"words":"love"}]}}',
      ),
    ).toThrow('finds "the" at word 2')
  })

  it('stops on an extension the registry does not know', () => {
    expect(() =>
      TokenPoints.parse('{"text":"like","ext":{"mood":[{"words":"love"}]}}', 'en'),
    ).toThrow('unknown extension "mood"')
  })

  it('stops on an alternative that starts with the same word', () => {
    expect(() =>
      TokenPoints.parse(
        '{"text":"like it","ext":{"alternatives":[{"words":"like this"}]}}',
        'en',
      ),
    ).toThrow('starts with the same word')
  })
})
