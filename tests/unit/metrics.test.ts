import { describe, expect, it } from 'vitest'

import { calculateAccuracyPercent, calculateWordsPerMinute } from '~/utils/practice/metrics'

describe('calculateWordsPerMinute', () => {
  it('divides finished words by active minutes', () => {
    expect(calculateWordsPerMinute({ wordCount: 45, activeDurationMs: 90_000 })).toBe(30)
  })

  it('is zero before any time has passed', () => {
    expect(calculateWordsPerMinute({ wordCount: 25, activeDurationMs: 0 })).toBe(0)
  })
})

describe('calculateAccuracyPercent', () => {
  it('is the share of correct keystrokes', () => {
    expect(calculateAccuracyPercent({ correctChars: 19, totalTypedChars: 20 })).toBe(95)
  })

  it('starts at 100 before anything is typed', () => {
    expect(calculateAccuracyPercent({ correctChars: 0, totalTypedChars: 0 })).toBe(100)
  })
})
