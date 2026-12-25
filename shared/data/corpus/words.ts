import * as v from 'valibot'

/** Letters, digits, apostrophes and hyphens, with single spaces between words. */
const WORDS_PATTERN = /^[\p{L}\p{N}'-]+(?: [\p{L}\p{N}'-]+)*$/u

/** Words as typed, with no punctuation. */
export const words = v.pipe(v.string(), v.regex(WORDS_PATTERN))

/** Return the first word of `text` in lower case. */
export function readFirstWord(text: string): string {
  return text.split(' ')[0]?.toLocaleLowerCase() ?? ''
}
