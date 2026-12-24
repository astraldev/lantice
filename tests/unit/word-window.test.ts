import { describe, expect, it } from 'vitest'

import { readWordWindow } from '~/utils/practice/word-window'

const sizes = { ahead: 2, earlierWidth: 100, laterWidth: 50 }
/** Three words of 90 fit on a line. */
const widths = Array.from({ length: 12 }, () => 90)

function read(active: number, lines: number, showsEarlier = false) {
  const room = { width: 300, lines, gap: 10 }
  return readWordWindow({ active, widths, showsEarlier, room, sizes })
}

describe('readWordWindow', () => {
  it('shows every word when the lines fit the screen', () => {
    expect(read(11, 4)).toEqual({ start: 0, end: 12 })
  })

  it('folds as few words as it can when they do not fit', () => {
    expect(read(0, 3)).toEqual({ start: 0, end: 8 })
    expect(read(5, 3)).toEqual({ start: 0, end: 8 })
    expect(read(11, 3)).toEqual({ start: 4, end: 12 })
  })

  it('always shows the word being typed', () => {
    expect(read(6, 1)).toMatchObject({ start: 6, end: 7 })
  })

  it('shows every earlier word when asked', () => {
    expect(read(11, 3, true)).toEqual({ start: 0, end: 12 })
  })
})
