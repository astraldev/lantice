import { describe, expect, it } from 'vitest'
import type { TargetWordToken } from '~~/shared/types/corpus'
import { AnswerRoute } from '~~/shared/utils/answer-route'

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
    ext: { alternatives: [{ words: 'around', span: 1, reason: 'Same meaning' }] },
  },
]

describe('AnswerRoute', () => {
  it('offers the story word first, then each alternative that fits', () => {
    const route = AnswerRoute.of(tokens)
    expect(route.candidates(0, '').map(({ text }) => text)).toEqual(['He', 'She', 'She'])
    expect(route.candidates(0, 'S').map(({ text }) => text)).toEqual(['She', 'She'])
    expect(route.candidates(2, 'a')).toEqual([
      { text: 'around', alternative: { words: 'around', span: 1, reason: 'Same meaning' } },
    ])
    expect(route.read(2, 'around')).toMatchObject({ spelling: 'around', endsSentence: true })
    expect(route.read(0, 'She')).toMatchObject({ endsSentence: false })
  })

  it('adds the later words of an alternative only once its first word is taken', () => {
    const route = AnswerRoute.of(tokens)
    const alternative = route.candidates(0, 'She')[0]?.alternative
    if (!alternative) {
      throw new Error('The fixture must offer an alternative')
    }
    const taken = route.take(0, alternative)
    expect(taken.words.map(({ text, key }) => [text, key])).toEqual([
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
    const first = route.candidates(0, 'She')[0]?.alternative
    if (!first) {
      throw new Error('The fixture must offer an alternative')
    }
    const taken = route.take(0, first)
    const second = taken.candidates(2, 's')[0]?.alternative
    if (!second) {
      throw new Error('The route must offer the other ending')
    }
    expect(taken.take(2, second).words.map(({ text, key }) => [text, key])).toEqual([
      ['She', '0'],
      ['was', '0.1'],
      ['searching', '0.2'],
      ['for', '2'],
    ])
  })

  it('keeps the punctuation and records the alternative that was typed', () => {
    const route = AnswerRoute.of(tokens)
    const alternative = route.candidates(2, 'a')[0]?.alternative
    if (!alternative) {
      throw new Error('The fixture must offer an alternative')
    }
    expect(route.take(2, alternative).at(2)).toMatchObject({
      text: 'around',
      trailingPunct: '.',
      chosen: { reason: 'Same meaning' },
    })
  })
})
