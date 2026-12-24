import { describe, expect, it } from 'vitest'
import { doesCharMatch } from '~~/shared/utils/diacritics'

describe('doesCharMatch', () => {
  it('accepts a base letter for an accented one', () => {
    expect(doesCharMatch({ typed: 'e', expected: 'é' })).toBe(true)
    expect(doesCharMatch({ typed: 'c', expected: 'ç' })).toBe(true)
    expect(doesCharMatch({ typed: 'ا', expected: 'إ' })).toBe(true)
  })

  it('rejects a different letter', () => {
    expect(doesCharMatch({ typed: 'a', expected: 'é' })).toBe(false)
  })

  it('requires the same accent when accents are strict', () => {
    expect(doesCharMatch({ typed: 'e', expected: 'é', strictAccents: true })).toBe(false)
    expect(doesCharMatch({ typed: 'ا', expected: 'إ', strictAccents: true })).toBe(false)
    expect(doesCharMatch({ typed: 'é', expected: 'é', strictAccents: true })).toBe(true)
  })

  it('ignores case either way', () => {
    expect(doesCharMatch({ typed: 'l', expected: 'L' })).toBe(true)
    expect(doesCharMatch({ typed: 'É', expected: 'é', strictAccents: true })).toBe(true)
  })
})
