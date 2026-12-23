import { describe, expect, it } from 'vitest'

import { doesCharMatch } from '../../shared/utils/diacritics'

describe('doesCharMatch', () => {
  it('matches accented letters from base letters and ignores case by default', () => {
    expect(doesCharMatch({ typed: 'e', expected: 'é' })).toBe(true)
    expect(doesCharMatch({ typed: 'e', expected: 'è' })).toBe(true)
    expect(doesCharMatch({ typed: 'c', expected: 'ç' })).toBe(true)
    expect(doesCharMatch({ typed: 'l', expected: 'L' })).toBe(true)
    expect(doesCharMatch({ typed: 'a', expected: 'é' })).toBe(false)
  })

  it('requires exact diacritics when strictAccents is enabled', () => {
    expect(doesCharMatch({ typed: 'e', expected: 'é', strictAccents: true })).toBe(false)
    expect(doesCharMatch({ typed: 'é', expected: 'é', strictAccents: true })).toBe(true)
    expect(doesCharMatch({ typed: 'É', expected: 'é', strictAccents: true })).toBe(true)
  })

  it('enforces letter case when ignoreCase is false', () => {
    expect(doesCharMatch({ typed: 'l', expected: 'L', ignoreCase: false })).toBe(false)
    expect(doesCharMatch({ typed: 'L', expected: 'L', ignoreCase: false })).toBe(true)
  })
})
