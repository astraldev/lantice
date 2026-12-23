import { describe, expect, it } from 'vitest'

import {
  calculateAccuracyPercent,
  calculateWordsPerMinute,
} from '../../app/utils/practiceMetrics'
import { formatElapsedDuration } from '../../app/utils/time'

describe('practice utilities', () => {
  it('computes words per minute from active elapsed duration', () => {
    expect(calculateWordsPerMinute({ correctChars: 150, activeDurationMs: 60000 })).toBe(30)
    expect(calculateWordsPerMinute({ correctChars: 25, activeDurationMs: 0 })).toBe(0)
  })

  it('computes typing accuracy and defaults to 100 before input starts', () => {
    expect(calculateAccuracyPercent({ correctChars: 0, totalTypedChars: 0 })).toBe(100)
    expect(calculateAccuracyPercent({ correctChars: 19, totalTypedChars: 20 })).toBe(95)
  })

  it('formats elapsed durations including multi-hour sessions', () => {
    expect(formatElapsedDuration(0)).toBe('0:00')
    expect(formatElapsedDuration(65000)).toBe('1:05')
    expect(formatElapsedDuration(3665000)).toBe('61:05')
  })
})
