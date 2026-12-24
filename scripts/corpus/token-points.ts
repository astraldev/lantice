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
/** One place in one story. */
const pinnedSchema = v.strictObject({
  story: v.pipe(v.string(), v.minLength(1)),
  sentence: v.pipe(v.number(), v.integer(), v.minValue(0)),
  token: v.pipe(v.number(), v.integer(), v.minValue(0)),
  text: words,
  ext: extSchema,
})
/** Every place the words appear, in any story. */
const sharedSchema = v.strictObject({ text: words, ext: extSchema })
const lineSchema = v.union([pinnedSchema, sharedSchema])

type PinnedLine = Omit<v.InferOutput<typeof pinnedSchema>, 'ext'> & {
  values: TokenExtensionValues
}
type SharedLine = Omit<v.InferOutput<typeof sharedSchema>, 'ext'> & {
  values: TokenExtensionValues
}
type WordExtensions = Map<number, TokenExtensions>

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

/**
 * Token points of one typed language, read from JSON lines. Each extension is checked by its
 * entry in `TOKEN_EXTENSIONS`, and a name the registry doesn't know stops the build. The
 * `token-extensions` skill describes the format.
 */
export class TokenPoints {
  /** Pinned lines by `storyId:sentence`. */
  private readonly pinned: Map<string, PinnedLine[]>
  /** Shared lines by first word, so each word looks only at the lines that could start there. */
  private readonly shared: Map<string, SharedLine[]>
  private readonly language: string

  private constructor(lines: (PinnedLine | SharedLine)[], language: string) {
    this.pinned = Map.groupBy(
      lines.filter((line) => 'story' in line),
      (line) => `${line.story}:${line.sentence}`,
    )
    this.shared = Map.groupBy(
      lines.filter((line) => !('story' in line)),
      (line) => readFirstWord(line.text),
    )
    this.language = language
  }

  /** Read and check the points in `jsonl`, one JSON object per line, for `language`. */
  static parse(jsonl: string, language: string): TokenPoints {
    const lines = jsonl
      .split('\n')
      .map((line, index) => ({ line: line.trim(), number: index + 1 }))
      .filter((entry) => entry.line)
      .map((entry) => {
        const result = v.safeParse(lineSchema, JSON.parse(entry.line))
        if (!result.success) {
          throw new Error(`Point on line ${entry.number} is not valid: ${entry.line}`)
        }
        const { ext, ...place } = result.output
        const values = TokenPoints.readValues({ ext, text: place.text, number: entry.number })
        return { ...place, values }
      })
    return new TokenPoints(lines, language)
  }

  /**
   * The stories with the points on the words they belong to: `token.ext` for a story's own
   * language, `sentence.sourceExt` for English. Throws on any mismatch.
   */
  applyTo(stories: Story[]): Story[] {
    const placed = new Set<string>()
    const result = stories.map((story) => ({
      ...story,
      sentences: story.sentences.map((sentence) => {
        const key = `${story.id}:${sentence.index}`
        if (this.pinned.has(key)) {
          placed.add(key)
        }
        return this.writeExt(sentence, this.readSentence({ key, story, sentence }))
      }),
    }))
    const missing = [...this.pinned.keys()].find((key) => !placed.has(key))
    if (missing) {
      throw new Error(`Point for a missing sentence: ${missing}`)
    }
    return result
  }

  private readSentence(place: { key: string; story: Story; sentence: AlignedSentence }) {
    const tokens = this.readTokens(place.story, place.sentence)
    const byWord: WordExtensions = new Map()
    for (const line of this.pinned.get(place.key) ?? []) {
      const span = line.text.split(' ').length
      const actual = tokens.slice(line.token, line.token + span).map((token) => token.text)
      if (actual.join(' ') !== line.text) {
        throw new Error(
          `Point for "${line.text}" in ${place.key} finds "${actual.join(' ')}" at word ${line.token}.`,
        )
      }
      TokenPoints.addValues(byWord, { token: line.token, span, values: line.values })
    }
    for (const [start, token] of tokens.entries()) {
      for (const line of this.shared.get(token.text.toLocaleLowerCase()) ?? []) {
        const span = line.text.split(' ').length
        if (TokenPoints.isPhrase(tokens.slice(start, start + span), line.text)) {
          TokenPoints.addValues(byWord, { token: start, span, values: line.values })
        }
      }
    }
    return byWord
  }

  private writeExt(sentence: AlignedSentence, byWord: WordExtensions): AlignedSentence {
    if (byWord.size === 0) {
      return sentence
    }
    if (this.language === ENGLISH.code) {
      return { ...sentence, sourceExt: Object.fromEntries(byWord) }
    }
    const tokens = sentence.tokens.map((token, position) => {
      const ext = byWord.get(position)
      return ext ? { ...token, ext } : token
    })
    return { ...sentence, tokens }
  }

  /** Words typed for one side of a sentence, the same way the app splits them. */
  private readTokens(story: Story, sentence: AlignedSentence): TargetWordToken[] {
    if (this.language === ENGLISH.code) {
      return englishTokenizer.tokenize(sentence.sourceText)
    }
    return this.language === story.language ? sentence.tokens : []
  }

  /** Check each extension of a line against its registry entry. */
  private static readValues(line: {
    ext: Record<string, unknown[]>
    text: string
    number: number
  }): TokenExtensionValues {
    const values: TokenExtensionValues = {}
    for (const [name, entries] of Object.entries(line.ext)) {
      if (!isTokenExtensionName(name)) {
        throw new Error(`Point on line ${line.number} has an unknown extension "${name}".`)
      }
      const extension = TOKEN_EXTENSIONS[name]
      const result = v.safeParse(v.array(extension.entry), entries)
      if (!result.success) {
        throw new Error(
          `Point on line ${line.number} has a "${name}" entry that is not valid.`,
        )
      }
      for (const entry of result.output) {
        const problem = extension.verify?.(entry, line.text)
        if (problem) {
          throw new Error(`Point on line ${line.number}: ${problem}`)
        }
      }
      values[name] = result.output
    }
    return values
  }

  /** Add the entries of `values` to the word at `token`, each once, covering `span` words. */
  private static addValues(
    byWord: WordExtensions,
    place: { token: number; span: number; values: TokenExtensionValues },
  ) {
    const ext = byWord.get(place.token) ?? {}
    for (const name of Object.keys(place.values)) {
      if (isTokenExtensionName(name)) {
        TokenPoints.addEntries(ext, { name, span: place.span, values: place.values })
      }
    }
    byWord.set(place.token, ext)
  }

  private static addEntries<Name extends TokenExtensionName>(
    ext: TokenExtensions,
    added: { name: Name; span: number; values: TokenExtensionValues },
  ) {
    const known = ext[added.name] ?? []
    const seen = new Set(known.map((entry) => JSON.stringify(entry)))
    const entries = (added.values[added.name] ?? [])
      .map((value) => ({ ...value, span: added.span }))
      .filter((entry) => !seen.has(JSON.stringify(entry)))
    ext[added.name] = [...known, ...entries]
  }

  /** Whether `run` spells the words, in any case, with no punctuation inside. */
  private static isPhrase(run: TargetWordToken[], phrase: string): boolean {
    const wanted = phrase.toLocaleLowerCase().split(' ')
    return (
      run.length === wanted.length &&
      run.every((token, offset) => token.text.toLocaleLowerCase() === wanted[offset]) &&
      run.slice(0, -1).every((token) => !token.trailingPunct) &&
      run.slice(1).every((token) => !token.leadingPunct)
    )
  }
}
