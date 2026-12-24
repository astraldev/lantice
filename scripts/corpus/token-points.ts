import * as v from 'valibot'

import { ENGLISH } from '../../shared/data/languages.ts'
import type {
  TokenExtensionName,
  TokenExtensions,
  TokenExtensionValues,
} from '../../shared/data/token-extensions.ts'
import {
  TOKEN_EXTENSIONS,
  isTokenExtensionName,
  readFirstWord,
  words,
} from '../../shared/data/token-extensions.ts'
import type { AlignedSentence, Story, TargetWordToken } from '../../shared/types/corpus.ts'
import { SentenceTokenizer } from '../../shared/utils/tokenizer/sentence-tokenizer.ts'

const extSchema = v.pipe(
  v.record(v.string(), v.pipe(v.array(v.unknown()), v.minLength(1))),
  v.check((value) => Object.keys(value).length > 0, 'A point needs at least one extension.'),
)
const lineSchema = v.union([
  // One place in one story.
  v.strictObject({
    story: v.pipe(v.string(), v.minLength(1)),
    sentence: v.pipe(v.number(), v.integer(), v.minValue(0)),
    token: v.pipe(v.number(), v.integer(), v.minValue(0)),
    text: words,
    ext: extSchema,
  }),
  // Every place the words appear, in any story.
  v.strictObject({ text: words, ext: extSchema }),
])

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

/**
 * Read token points written as JSON lines, one file per typed language. Each extension is
 * checked by its entry in `TOKEN_EXTENSIONS`, and a name the registry doesn't know stops the
 * build. The `token-extensions` skill describes the format.
 */
export function parsePoints(jsonl: string) {
  return jsonl
    .split('\n')
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter(({ line }) => line)
    .map(({ line, number }) => {
      const result = v.safeParse(lineSchema, JSON.parse(line))
      if (!result.success) {
        throw new Error(`Point on line ${number} is not valid: ${line}`)
      }
      const { ext: raw, ...place } = result.output
      return { ...place, values: readValues(raw, place.text, number) }
    })
}

type PointLine = ReturnType<typeof parsePoints>[number]

/**
 * Write the points of `language` onto the words they belong to: `token.ext` for a story's own
 * language, `sentence.sourceExt` for English. Throws on any mismatch.
 */
export function addPoints(stories: Story[], language: string, lines: PointLine[]): Story[] {
  const pinned = Map.groupBy(
    lines.filter((line) => 'story' in line),
    (line) => `${line.story}:${line.sentence}`,
  )
  // Grouped by first word, so each word looks only at the lines that could start there.
  const shared = Map.groupBy(
    lines.filter((line) => !('story' in line)),
    (line) => readFirstWord(line.text),
  )
  const result = stories.map((story) => ({
    ...story,
    sentences: story.sentences.map((sentence) => {
      const key = `${story.id}:${sentence.index}`
      const tokens = readTokens(story, sentence, language)
      const byWord = new Map<number, TokenExtensions>()
      for (const line of pinned.get(key) ?? []) {
        const span = line.text.split(' ').length
        const actual = tokens.slice(line.token, line.token + span).map(({ text }) => text)
        if (actual.join(' ') !== line.text) {
          throw new Error(
            `Point for "${line.text}" in ${key} finds "${actual.join(' ')}" at word ${line.token}.`,
          )
        }
        addValues(byWord, line.token, span, line.values)
      }
      pinned.delete(key)
      for (const [start, token] of tokens.entries()) {
        for (const line of shared.get(token.text.toLocaleLowerCase()) ?? []) {
          if (isPhraseAt(tokens, start, line.text)) {
            addValues(byWord, start, line.text.split(' ').length, line.values)
          }
        }
      }
      return writeExt(sentence, language, byWord)
    }),
  }))
  const [missing] = pinned.keys()
  if (missing) {
    throw new Error(`Point for a missing sentence: ${missing}`)
  }
  return result
}

function writeExt(
  sentence: AlignedSentence,
  language: string,
  byWord: Map<number, TokenExtensions>,
): AlignedSentence {
  if (byWord.size === 0) {
    return sentence
  }
  if (language === ENGLISH.code) {
    return { ...sentence, sourceExt: Object.fromEntries(byWord) }
  }
  const tokens = sentence.tokens.map((token, position) => {
    const ext = byWord.get(position)
    return ext ? { ...token, ext } : token
  })
  return { ...sentence, tokens }
}

/** Add the entries of `values` to the word at `token`, each once, covering `span` words. */
function addValues(
  byWord: Map<number, TokenExtensions>,
  token: number,
  span: number,
  values: TokenExtensionValues,
) {
  const ext = byWord.get(token) ?? {}
  for (const name of Object.keys(values)) {
    if (isTokenExtensionName(name)) {
      addEntries(ext, name, span, values)
    }
  }
  byWord.set(token, ext)
}

function addEntries<Name extends TokenExtensionName>(
  ext: TokenExtensions,
  name: Name,
  span: number,
  values: TokenExtensionValues,
) {
  const known = ext[name] ?? []
  const seen = new Set(known.map((entry) => JSON.stringify(entry)))
  const added = (values[name] ?? [])
    .map((value) => ({ ...value, span }))
    .filter((entry) => !seen.has(JSON.stringify(entry)))
  ext[name] = [...known, ...added]
}

/** Check each extension of a line against its registry entry. */
function readValues(
  raw: Record<string, unknown[]>,
  text: string,
  lineNumber: number,
): TokenExtensionValues {
  const values: TokenExtensionValues = {}
  for (const [name, entries] of Object.entries(raw)) {
    if (!isTokenExtensionName(name)) {
      throw new Error(`Point on line ${lineNumber} has an unknown extension "${name}".`)
    }
    const extension = TOKEN_EXTENSIONS[name]
    const result = v.safeParse(v.array(extension.entry), entries)
    if (!result.success) {
      throw new Error(`Point on line ${lineNumber} has a "${name}" entry that is not valid.`)
    }
    for (const entry of result.output) {
      const problem = extension.verify?.(entry, text)
      if (problem) {
        throw new Error(`Point on line ${lineNumber}: ${problem}`)
      }
    }
    values[name] = result.output
  }
  return values
}

/** Words typed for one side of a sentence, the same way the app splits them. */
function readTokens(
  story: Story,
  sentence: AlignedSentence,
  language: string,
): TargetWordToken[] {
  if (language === ENGLISH.code) {
    return englishTokenizer.tokenize(sentence.sourceText)
  }
  return language === story.language ? sentence.tokens : []
}

/** Whether the words appear at `start` in order, in any case, with no punctuation inside. */
function isPhraseAt(tokens: TargetWordToken[], start: number, phrase: string): boolean {
  const wanted = phrase.toLocaleLowerCase().split(' ')
  const run = tokens.slice(start, start + wanted.length)
  return (
    run.length === wanted.length &&
    run.every((token, offset) => token.text.toLocaleLowerCase() === wanted[offset]) &&
    run.slice(0, -1).every((token) => !token.trailingPunct) &&
    run.slice(1).every((token) => !token.leadingPunct)
  )
}
