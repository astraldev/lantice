import { describe, expect, it } from 'vitest'

import { RecentErrors } from '~/utils/recent-errors'

describe('recent errors', () => {
  it('keeps the newest ones first, each with its place in the code', () => {
    const errors = new RecentErrors({ count: 2, chars: 300 })
    errors.add(new Error('first'))
    errors.add(new TypeError('second'))
    errors.add('third')

    expect(errors.list()).toEqual([
      'third',
      expect.stringMatching(/^TypeError: second at .+:\d+:\d+/),
    ])
  })

  it('cuts a long message', () => {
    const errors = new RecentErrors({ count: 2, chars: 10 })
    errors.add('a'.repeat(50))

    expect(errors.list()[0]).toHaveLength(10)
  })
})
