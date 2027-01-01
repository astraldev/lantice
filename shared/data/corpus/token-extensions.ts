import * as v from 'valibot'

import { readFirstWord, words } from './words.ts'

/** Schema and check for one kind of extra data on a word. */
interface TokenExtension<Schema extends v.GenericSchema> {
  /** Shape of one entry, as written in the data files. */
  entry: Schema
  /** Return why an entry is invalid for the words `text`, or `undefined` when it is valid. */
  verify?: (entry: v.InferOutput<Schema>, text: string) => string | undefined
}

function defineExtension<Schema extends v.GenericSchema>(
  extension: TokenExtension<Schema>,
): TokenExtension<Schema> {
  return extension
}

/**
 * The kinds of extra data a word can have. For an entry added here, the build checks the data,
 * writes it to the story files, and the app reads it from `token.ext`.
 */
export const TOKEN_EXTENSIONS = {
  /** Other wording that counts as correct in place of this word and those after it. */
  alternatives: defineExtension({
    entry: v.strictObject({
      /** Words to type instead. */
      words,
    }),
    // The first word shows which wording is being typed, so it has to differ.
    verify: (entry, text) => {
      if (readFirstWord(entry.words) === readFirstWord(text)) {
        return `"${entry.words}" starts with the same word as "${text}".`
      }
      return undefined
    },
  }),
  /** The word of the translated sentence that an English word translates. */
  translates: defineExtension({
    entry: v.strictObject({
      /** The word as the translated sentence writes it. */
      words,
    }),
  }),
}

/** Whether `name` is registered in `TOKEN_EXTENSIONS`. */
export function isTokenExtensionName(name: string): name is TokenExtensionName {
  return Object.hasOwn(TOKEN_EXTENSIONS, name)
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
