import { existsSync } from 'node:fs'
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

import { defineCommand, runMain } from 'citty'
import { consola } from 'consola'

import { ENGLISH } from '../shared/data/languages.ts'
import type { Story, TargetWordToken } from '../shared/types/corpus.ts'
import { SentenceTokenizer } from '../shared/utils/tokenizer/sentence-tokenizer.ts'

const POINTS_FOLDER = resolve(import.meta.dirname, 'corpus/points')
const CORPUS_FOLDER = resolve(import.meta.dirname, '../public/corpus')
/** Longest text one batch prints, so an agent reads it whole. */
const BATCH_MAX_CHARS = 20_000
/** Words shown on each side of an alternative. */
const CONTEXT_WORDS = 4

interface PointLine {
  story?: string
  sentence: number
  token: number
  text: string
  ext: { alternatives?: { words: string }[] }
}
interface PointFile {
  language: string
  lines: PointLine[]
}
interface Answer {
  /** Language, line number and position in the line, such as `fr12.0`. */
  id: string
  words: string
  line: PointLine
}
interface Batch {
  text: string
  answers: Answer[]
}
interface Strike {
  id: string
  words: string
  reason: string
}
interface Note {
  batch: number
  strikes: Strike[]
}

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

function parseLines<Line>(jsonl: string): Line[] {
  return jsonl
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))
}

async function loadPointFiles(): Promise<PointFile[]> {
  const names = (await readdir(POINTS_FOLDER)).toSorted()
  return Promise.all(
    names.map(async (name) => ({
      language: basename(name, '.jsonl'),
      lines: parseLines<PointLine>(await readFile(join(POINTS_FOLDER, name), 'utf8')),
    })),
  )
}

async function loadStories(): Promise<Story[]> {
  const names = (await readdir(CORPUS_FOLDER, { recursive: true })).toSorted()
  const paths = names.filter((name) => /^\w+\/\w+\/(?!index\.json).+\.json$/.test(name))
  return Promise.all(
    paths.map(async (path) => JSON.parse(await readFile(join(CORPUS_FOLDER, path), 'utf8'))),
  )
}

function listAnswers(file: PointFile): Answer[] {
  return file.lines.flatMap((line, number) =>
    (line.ext.alternatives ?? []).map(({ words }, position) => ({
      id: `${file.language}${number + 1}.${position}`,
      words,
      line,
    })),
  )
}

function joinTokens(tokens: TargetWordToken[]): string {
  return tokens
    .map((token) => (token.leadingPunct ?? '') + token.text + (token.trailingPunct ?? ''))
    .join(' ')
}

/** The words around the answer, with the answer in place. */
function describeAnswer(answer: Answer, tokens: TargetWordToken[]): string {
  const { token: start, text } = answer.line
  const end = start + text.split(' ').length
  const lead = tokens[start]?.leadingPunct ?? ''
  const trail = tokens[end - 1]?.trailingPunct ?? ''
  const before = joinTokens(tokens.slice(Math.max(0, start - CONTEXT_WORDS), start))
  const after = joinTokens(tokens.slice(end, end + CONTEXT_WORDS))
  const place = `${before} ${lead}[${answer.words}]${trail} ${after}`.trim()
  return `${answer.id} ${text} => ${place}`
}

function describeStory(story: Story, answers: Answer[]): Batch {
  const own = answers.filter((answer) => answer.line.story === story.id)
  const rows = story.sentences.flatMap((sentence) => {
    const here = own.filter((answer) => answer.line.sentence === sentence.index)
    const english = here.filter((answer) => answer.id.startsWith(ENGLISH.code))
    const translated = here.filter((answer) => !answer.id.startsWith(ENGLISH.code))
    const englishTokens = englishTokenizer.tokenize(sentence.sourceText)
    return [
      '',
      `EN: ${sentence.sourceText}`,
      `${story.language}: ${sentence.targetText}`,
      ...english.map((answer) => describeAnswer(answer, englishTokens)),
      ...translated.map((answer) => describeAnswer(answer, sentence.tokens)),
    ]
  })
  return { text: [`# ${story.id}`, ...rows].join('\n'), answers: own }
}

function buildBatches(stories: Story[], files: PointFile[]): Batch[] {
  const answers = files.flatMap(listAnswers)
  const batches: Batch[] = []
  for (const story of stories) {
    const part = describeStory(story, answers)
    const last = batches.at(-1)
    if (last && last.text.length + part.text.length < BATCH_MAX_CHARS) {
      last.text += `\n\n${part.text}`
      last.answers.push(...part.answers)
    } else {
      batches.push(part)
    }
  }
  return batches
}

async function loadNotes(path: string): Promise<Note[]> {
  return existsSync(path) ? parseLines<Note>(await readFile(path, 'utf8')) : []
}

/** Read `fr12.0 wrong article; en7.1 other meaning`, or `none`. */
function parseStrikes(input: string, batch: Batch): Strike[] {
  if (input.trim() === 'none') {
    return []
  }
  const parts = input
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.map((part) => {
    const [id = '', ...reason] = part.split(' ')
    const answer = batch.answers.find((item) => item.id === id)
    if (!answer || reason.length === 0) {
      throw new Error(`"${part}" needs an id from this batch and a reason. Nothing was saved.`)
    }
    if (reason.some((word) => batch.answers.some((item) => item.id === word))) {
      throw new Error(`"${part}" names two answers. Split them with ";". Nothing was saved.`)
    }
    return { id, words: answer.words, reason: reason.join(' ') }
  })
}

/** Throws when the points changed since the review, because the ids then name other answers. */
function checkStrikes(strikes: Strike[], files: PointFile[]) {
  const wordsById = new Map(
    files.flatMap(listAnswers).map((answer) => [answer.id, answer.words]),
  )
  const stale = strikes.find((strike) => wordsById.get(strike.id) !== strike.words)
  if (stale) {
    throw new Error(`${stale.id} is no longer "${stale.words}". Nothing was removed.`)
  }
}

function removeStruck(file: PointFile, struck: Set<string>): PointLine[] {
  return file.lines.flatMap((line, number) => {
    const { alternatives, ...others } = line.ext
    if (!alternatives) {
      return [line]
    }
    const kept = alternatives.filter(
      (_, position) => !struck.has(`${file.language}${number + 1}.${position}`),
    )
    const ext = kept.length > 0 ? { ...others, alternatives: kept } : others
    return Object.keys(ext).length > 0 ? [{ ...line, ext }] : []
  })
}

const notesArg = {
  type: 'string',
  required: true,
  description: 'File that keeps the strikes and the progress.',
} as const

const next = defineCommand({
  meta: { name: 'next', description: 'Save the strikes for a batch and print the next one.' },
  args: {
    notes: notesArg,
    batch: { type: 'string', description: 'Batch the strikes are for.' },
    strike: { type: 'string', description: 'Such as "fr12.0 wrong article", or "none".' },
  },
  async run({ args }) {
    const batches = buildBatches(await loadStories(), await loadPointFiles())
    let position = (await loadNotes(args.notes)).length
    const current = batches[position]
    if (current && args.strike !== undefined) {
      if (args.batch !== String(position + 1)) {
        throw new Error(`The open batch is ${position + 1}. Nothing was saved.`)
      }
      const note: Note = {
        batch: position + 1,
        strikes: parseStrikes(args.strike, current),
      }
      await appendFile(args.notes, `${JSON.stringify(note)}\n`)
      position += 1
    }
    const open = batches[position]
    consola.log(
      open
        ? `BATCH ${position + 1} of ${batches.length}\n\n${open.text}`
        : 'Every batch is done.',
    )
  },
})

const apply = defineCommand({
  meta: { name: 'apply', description: 'Remove every struck alternative from the points.' },
  args: { notes: notesArg },
  async run({ args }) {
    const strikes = (await loadNotes(args.notes)).flatMap((note) => note.strikes)
    const files = await loadPointFiles()
    checkStrikes(strikes, files)
    const struck = new Set(strikes.map((strike) => strike.id))
    for (const file of files) {
      const jsonl = removeStruck(file, struck)
        .map((line) => `${JSON.stringify(line)}\n`)
        .join('')
      await writeFile(join(POINTS_FOLDER, `${file.language}.jsonl`), jsonl)
    }
    consola.success(`Removed ${struck.size} alternatives. Build the stories again.`)
  },
})

void runMain(
  defineCommand({
    meta: { name: 'review-points', description: 'Proofread the alternative answers.' },
    subCommands: { next, apply },
  }),
)
