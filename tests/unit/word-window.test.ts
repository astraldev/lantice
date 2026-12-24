import { describe, expect, it } from 'vitest'

import { readWordWindow } from '~/utils/practice/word-window'

const window = { before: 1, after: 2, wholeWidth: 40, buttonWidth: 15 }

describe('readWordWindow', () => {
  it('shows a sentence whole by the room it takes, not by its number of words', () => {
    const short = Array.from({ length: 8 }, () => 'ab')
    const long = Array.from({ length: 8 }, () => 'abcdefgh')
    expect(readWordWindow({ active: 7, words: short, showsEarlier: false, window })).toEqual({
      start: 0,
      end: 8,
    })
    expect(readWordWindow({ active: 4, words: long, showsEarlier: false, window })).toEqual({
      start: 3,
      end: 7,
    })
  })

  it('keeps earlier words that take less room than the button', () => {
    const words = ['ab', 'ab', 'abcdefghijkl', 'abcdefghijkl', 'abcdefghijkl']
    const read = (active: number) =>
      readWordWindow({ active, words, showsEarlier: false, window }).start
    expect(read(3)).toBe(0)
    expect(read(4)).toBe(3)
  })

  it('shows every earlier word when asked, and stops at the end of the sentence', () => {
    const words = Array.from({ length: 12 }, () => 'abcdefgh')
    expect(readWordWindow({ active: 10, words, showsEarlier: true, window })).toEqual({
      start: 0,
      end: 12,
    })
  })
})
