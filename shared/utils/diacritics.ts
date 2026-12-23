/** Options controlling character comparison during translation typing. */
export interface CharMatchOptions {
  /** Typed character from user input. */
  typed: string
  /** Expected canonical character from the target word. */
  expected: string
  /** Require exact diacritics when true. @default false */
  strictAccents?: boolean
  /** Ignore letter case differences when true. @default true */
  ignoreCase?: boolean
}

const COLLATORS = {
  base: new Intl.Collator(undefined, { sensitivity: 'base' }),
  accent: new Intl.Collator(undefined, { sensitivity: 'accent' }),
  case: new Intl.Collator(undefined, { sensitivity: 'case' }),
  variant: new Intl.Collator(undefined, { sensitivity: 'variant' }),
}

const ARABIC_ALEF_VARIANTS = new Set(['أ', 'إ', 'آ', 'ٱ'])

function normalizeLenientArabic(char: string): string {
  return ARABIC_ALEF_VARIANTS.has(char) ? 'ا' : char
}

/** Return true when a typed character matches the expected target character. */
export function doesCharMatch(options: CharMatchOptions): boolean {
  const strictAccents = options.strictAccents ?? false
  const ignoreCase = options.ignoreCase ?? true

  const typed = strictAccents ? options.typed : normalizeLenientArabic(options.typed)
  const expected = strictAccents ? options.expected : normalizeLenientArabic(options.expected)

  if (!strictAccents && ignoreCase) {
    return COLLATORS.base.compare(typed, expected) === 0
  }
  if (strictAccents && ignoreCase) {
    return COLLATORS.accent.compare(typed, expected) === 0
  }
  if (!strictAccents && !ignoreCase) {
    return COLLATORS.case.compare(typed, expected) === 0
  }
  return COLLATORS.variant.compare(typed, expected) === 0
}
