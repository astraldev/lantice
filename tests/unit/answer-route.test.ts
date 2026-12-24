import { describe, expect, it } from 'vitest'
import type { TargetWordToken } from '~~/shared/types/corpus'

import { AnswerRoute } from '~/utils/practice/answer-route'

const tokens: TargetWordToken[] = [
  {
    index: 0,
    text: 'He',
    leadingPunct: '"',
    ext: {
      alternatives: [
        { words: 'she was looking', span: 2 },
        { words: 'she was searching', span: 2 },
      ],
    },
  },
  { index: 1, text: 'searched' },
  {
    index: 2,
    text: 'for',
    trailingPunct: '.',
    ext: { alternatives: [{ words: 'around', span: 1 }] },
  },
]

/** The alternative that typing `typed` at `position` starts. */
function readAlternative(route: AnswerRoute, place: { position: number; typed: string }) {
  const alternative = route.candidates(place.position, place.typed)[0]?.alternative
  if (!alternative) {
    throw new Error(`The route must offer an alternative for "${place.typed}"`)
  }
  return alternative
}

describe('AnswerRoute', () => {
  it('offers the story word first, then each alternative that fits, and knows which ends the sentence', () => {
    const route = AnswerRoute.of(tokens)
    expect(route.candidates(0, '').map((candidate) => candidate.text)).toEqual([
      'He',
      'She',
      'She',
    ])
    expect(route.candidates(0, 'S').map((candidate) => candidate.text)).toEqual(['She', 'She'])
    expect(route.candidates(2, 'a')).toEqual([
      { text: 'around', alternative: { words: 'around', span: 1 } },
    ])
    expect(route.read(2, 'around')).toMatchObject({ spelling: 'around', endsSentence: true })
    expect(route.read(0, 'She')).toMatchObject({ endsSentence: false })
  })

  it('adds the later words of an alternative only once its first word is taken, leaving the old route as it was', () => {
    const route = AnswerRoute.of(tokens)
    const taken = route.take(0, readAlternative(route, { position: 0, typed: 'She' }))
    expect(taken.words.map((word) => [word.text, word.key])).toEqual([
      ['She', '0'],
      ['was', '0.1'],
      ['looking', '0.2'],
      ['for', '2'],
    ])
    expect(taken.at(0)?.leadingPunct).toBe('"')
    expect(taken.at(1)?.ext).toBeUndefined()
    expect(taken.at(2)?.ext?.alternatives).toEqual([{ words: 'searching', span: 1 }])
    expect(route.length).toBe(3)
  })

  it('goes on with another alternative that starts with the same word', () => {
    const route = AnswerRoute.of(tokens)
    const taken = route.take(0, readAlternative(route, { position: 0, typed: 'She' }))
    const second = readAlternative(taken, { position: 2, typed: 's' })
    expect(taken.take(2, second).words.map((word) => [word.text, word.key])).toEqual([
      ['She', '0'],
      ['was', '0.1'],
      ['searching', '0.2'],
      ['for', '2'],
    ])
  })

  it('replaces more of the story when the wording turned to covers more words', () => {
    const route = AnswerRoute.of([
      {
        index: 0,
        text: 'is',
        ext: {
          alternatives: [
            { words: 'will soon leave', span: 3 },
            { words: 'will leave', span: 2 },
          ],
        },
      },
      { index: 1, text: 'leaving' },
      { index: 2, text: 'soon' },
    ])
    const taken = route.take(0, readAlternative(route, { position: 0, typed: 'will' }))
    expect(taken.words.map((word) => word.text)).toEqual(['will', 'leave', 'soon'])
    const longer = readAlternative(taken, { position: 1, typed: 's' })
    expect(taken.take(1, longer).words.map((word) => word.text)).toEqual([
      'will',
      'soon',
      'leave',
    ])
  })

  it('keeps the punctuation of the word that was replaced', () => {
    const route = AnswerRoute.of(tokens)
    const alternative = readAlternative(route, { position: 2, typed: 'a' })
    expect(route.take(2, alternative).at(2)).toMatchObject({
      text: 'around',
      trailingPunct: '.',
    })
  })
})
