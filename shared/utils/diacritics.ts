export interface CharMatchOptions {
  /** Typed character. */
  typed: string
  /** Character in the word. */
  expected: string
  /** Require exact accents. @default false */
  strictAccents?: boolean
}

const LENIENT = new Intl.Collator(undefined, { sensitivity: 'base' })
const STRICT = new Intl.Collator(undefined, { sensitivity: 'accent' })
const ALEF_VARIANTS = /[أإآٱ]/u

/** Compare a typed character with the expected one, ignoring case. */
export function doesCharMatch(options: CharMatchOptions): boolean {
  const { typed, expected, strictAccents = false } = options
  if (strictAccents) {
    return STRICT.compare(typed, expected) === 0
  }
  return (
    LENIENT.compare(
      typed.replace(ALEF_VARIANTS, 'ا'),
      expected.replace(ALEF_VARIANTS, 'ا'),
    ) === 0
  )
}
