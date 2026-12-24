import { describe, expect, it } from 'vitest'

import { formatElapsedDuration, splitStoryTime } from '~/utils/time'

describe('formatElapsedDuration', () => {
  it('pads seconds', () => {
    expect(formatElapsedDuration(65_000)).toBe('1:05')
  })

  it('keeps counting minutes after an hour', () => {
    expect(formatElapsedDuration(3_665_000)).toBe('61:05')
  })
})

describe('splitStoryTime', () => {
  it('rounds down to whole seconds, like the clock during the story', () => {
    expect(splitStoryTime(65_999)).toEqual([
      { value: 1, suffix: ' min' },
      { value: 5, suffix: ' s' },
    ])
  })
})
