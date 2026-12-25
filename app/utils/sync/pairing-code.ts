// Without 0, O, 1 and I, which look alike. 256 divides evenly by 32, so each character is as
// likely.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const LENGTH = 8
const HASH_PREFIX = '#sync='

/** Short code that two devices use to find each other. */
export class PairingCode {
  /** The code without spaces. */
  readonly value: string

  private constructor(value: string) {
    this.value = value
  }

  static createRandom(): PairingCode {
    const picks = crypto.getRandomValues(new Uint8Array(LENGTH))
    return new PairingCode(
      Array.from(picks, (pick) => ALPHABET[pick % ALPHABET.length]).join(''),
    )
  }

  /** Parse a typed code in any case and spacing. Returns `null` while it is incomplete. */
  static parse(typed: string): PairingCode | null {
    const value = typed.replace(/[^a-z0-9]/gi, '').toUpperCase()
    return value.length === LENGTH ? new PairingCode(value) : null
  }

  /** Read the code from the end of a link made with `path`. */
  static fromHash(hash: string): PairingCode | null {
    return hash.startsWith(HASH_PREFIX)
      ? PairingCode.parse(hash.slice(HASH_PREFIX.length))
      : null
  }

  /** The code in two halves, for display. */
  get spaced(): string {
    return this.value.replace(/^.{4}/, '$& ')
  }

  /** Path of the page that opens sync with this code filled in. */
  get path(): string {
    return `/settings${HASH_PREFIX}${this.value}`
  }
}
