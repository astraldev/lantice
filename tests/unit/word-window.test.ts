import { describe, expect, it } from 'vitest'

import { readWordWindow } from '~/utils/practice/word-window'

describe('readWordWindow', () => {
  it('shows a few words on each side of the active one', () => {
    expect(readWordWindow({ active: 10, length: 40, showsEarlier: false })).toEqual({
      start: 7,
      end: 17,
    })
  })

  it('shows every earlier word when asked, and stops at the end of the sentence', () => {
    expect(readWordWindow({ active: 10, length: 12, showsEarlier: true })).toEqual({
      start: 0,
      end: 12,
    })
  })
})
