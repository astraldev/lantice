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

/** Return true when a typed character matches the expected target character. */
export function doesCharMatch(options: CharMatchOptions): boolean {
  const strictAccents = options.strictAccents ?? false
  const ignoreCase = options.ignoreCase ?? true

  if (!strictAccents && ignoreCase) {
    return COLLATORS.base.compare(options.typed, options.expected) === 0
  }
  if (strictAccents && ignoreCase) {
    return COLLATORS.accent.compare(options.typed, options.expected) === 0
  }
  if (!strictAccents && !ignoreCase) {
    return COLLATORS.case.compare(options.typed, options.expected) === 0
  }
  return COLLATORS.variant.compare(options.typed, options.expected) === 0
}
