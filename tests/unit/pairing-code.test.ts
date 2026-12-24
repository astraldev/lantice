import { describe, expect, it } from 'vitest'

import { PairingCode } from '~/utils/sync/pairing-code'

describe('PairingCode', () => {
  it('is the same after being shown and retyped in lowercase', () => {
    const code = PairingCode.createRandom()

    const retyped = PairingCode.parse(code.spaced.toLowerCase())

    expect(retyped?.value).toBe(code.value)
  })

  it('is the same after being scanned from a link', () => {
    const code = PairingCode.createRandom()

    const scanned = PairingCode.fromHash(new URL(code.path, 'https://app.test').hash)

    expect(scanned?.value).toBe(code.value)
  })

  it('is missing until all characters are typed', () => {
    expect(PairingCode.parse('ABCD 234')).toBeNull()
  })

  it('is not read from an unrelated link', () => {
    expect(PairingCode.fromHash('#typing')).toBeNull()
  })
})
