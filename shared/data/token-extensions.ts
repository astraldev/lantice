import * as v from 'valibot'

/** Letters, digits, apostrophes and hyphens, with single spaces between words. */
const WORDS_PATTERN = /^[\p{L}\p{N}'-]+(?: [\p{L}\p{N}'-]+)*$/u

/** Words as typed, with no punctuation. */
export const words = v.pipe(v.string(), v.regex(WORDS_PATTERN))

/** What one kind of extra data on a word looks like, and what makes an entry wrong. */
interface TokenExtension<Schema extends v.GenericSchema> {
  /** Shape of one entry, as written in the data files. */
  entry: Schema
  /** Why an entry cannot stand at the words `text`, or nothing when it can. */
  verify?: (entry: v.InferOutput<Schema>, text: string) => string | undefined
}

function defineExtension<Schema extends v.GenericSchema>(
  extension: TokenExtension<Schema>,
): TokenExtension<Schema> {
  return extension
}

/** First word of `text`, in lower case, which groups lines and alternatives by how they start. */
export function readFirstWord(text: string): string {
  return text.split(' ')[0]?.toLocaleLowerCase() ?? ''
}

/**
 * Extra data a word in a story may carry. Add an entry here and the build checks it, the story
 * files keep it and the app can read it by name, with no other change.
 */
export const TOKEN_EXTENSIONS = {
  /** Other wording that counts as correct from this word on. */
  alternatives: defineExtension({
    entry: v.strictObject({
      /** Words to type instead. */
      words,
      /** Why the wording is accepted, such as `British spelling`. */
      reason: v.optional(v.pipe(v.string(), v.minLength(1))),
    }),
    // Typing the first word must tell the two apart.
    verify: (entry, text) => {
      if (readFirstWord(entry.words) === readFirstWord(text)) {
        return `"${entry.words}" starts with the same word as "${text}".`
      }
      return undefined
    },
  }),
}

export type TokenExtensionName = keyof typeof TOKEN_EXTENSIONS

/** One entry of an extension, as written in the data files. */
type TokenExtensionValue<Name extends TokenExtensionName> = v.InferOutput<
  (typeof TOKEN_EXTENSIONS)[Name]['entry']
>

/** One entry of an extension on a word, with how many of the story's words it covers. */
export type TokenExtensionEntry<Name extends TokenExtensionName> =
  TokenExtensionValue<Name> & {
    /** Number of the story's words the entry replaces, from the word it sits on. */
    span: number
  }

/** Extensions as written for one place in the data files. */
export type TokenExtensionValues = {
  [Name in TokenExtensionName]?: TokenExtensionValue<Name>[]
}

/** Extensions on one word of a story. */
export type TokenExtensions = {
  [Name in TokenExtensionName]?: TokenExtensionEntry<Name>[]
}

/** Whether `name` is registered in `TOKEN_EXTENSIONS`. */
export function isTokenExtensionName(name: string): name is TokenExtensionName {
  return Object.hasOwn(TOKEN_EXTENSIONS, name)
}
