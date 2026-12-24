import { describe, expect, it } from 'vitest'

import { readWordWindow } from '~/utils/practice/word-window'

const window = { before: 3, after: 6 }

describe('readWordWindow', () => {
  it('shows a few words on each side of the active one', () => {
    expect(readWordWindow({ active: 10, length: 40, showsEarlier: false, window })).toEqual({
      start: 7,
      end: 17,
    })
  })

  it('shows every earlier word when asked, and stops at the end of the sentence', () => {
    expect(readWordWindow({ active: 10, length: 12, showsEarlier: true, window })).toEqual({
      start: 0,
      end: 12,
    })
  })
})
