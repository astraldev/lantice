import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

import { defineCommand, runMain } from 'citty'
import { consola } from 'consola'
import { uniq } from 'es-toolkit'

import { ENGLISH } from '#shared/data/languages.ts'
import type { Story, TargetWordToken } from '#shared/types/corpus.ts'
import { orientStory } from '#shared/utils/orient-story.ts'

import { loadStories } from './corpus/output/load-corpus.ts'

const CORPUS_FOLDER = resolve(import.meta.dirname, '../public/corpus')
const LINKS_FOLDER = resolve(import.meta.dirname, 'corpus/links')

/** Words of one language, each with the words of the other language that translate it. */
type WordMap = Record<string, string[]>

interface SentenceWords {
  source: string[]
  target: string[]
}

interface MapRequest {
  /** Folder of the word-graph project. */
  wordGraph: string
  from: string
  to: string
  /** A word and the words of its sentence in the other language. */
  rows: [string, string[]][]
}

const run = promisify(execFile)

function readWords(tokens: TargetWordToken[], language: string): string[] {
  return tokens.map((token) => token.text.toLocaleLowerCase(language))
}

function listSentences(stories: Story[], language: string): SentenceWords[] {
  return stories
    .flatMap((story) => orientStory(story, 'to-english').sentences)
    .map((sentence) => ({
      source: readWords(sentence.tokens, ENGLISH.code),
      target: readWords(sentence.practiceTokens, language),
    }))
}

/** Ask word-graph which words of each row's sentence translate its word. */
async function fetchMap(request: MapRequest): Promise<WordMap> {
  const { wordGraph, from, to, rows } = request
  const folder = await mkdtemp(join(tmpdir(), 'word-links-'))
  const input = join(folder, 'words.tsv')
  const output = join(folder, 'map.json')
  try {
    const lines = uniq(rows.map(([word, sentence]) => `${word}\t${sentence.join(' ')}`))
    await writeFile(input, lines.join('\n'))
    const options = ['--from', from, '--to', to, '--input', input, '--output', output]
    await run(process.execPath, ['scripts/make-map.ts', ...options], { cwd: wordGraph })
    return JSON.parse(await readFile(output, 'utf8'))
  } finally {
    await rm(folder, { recursive: true })
  }
}

/** Keep the translations that both directions agree on. One direction alone is often wrong. */
function joinMaps(fromSource: WordMap, fromTarget: WordMap): WordMap {
  const agreed = Object.entries(fromSource).map(([source, targets]): [string, string[]] => [
    source,
    targets.filter((target) => fromTarget[target]?.includes(source)),
  ])
  return Object.fromEntries(agreed.filter(([, targets]) => targets.length > 0))
}

/** Link the English words of a language's stories to the words that translate them. */
async function linkWords(
  sentences: SentenceWords[],
  options: { language: string; wordGraph: string },
): Promise<WordMap> {
  const { language, wordGraph } = options
  const [fromSource, fromTarget] = await Promise.all([
    fetchMap({
      wordGraph,
      from: ENGLISH.code,
      to: language,
      rows: sentences.flatMap(({ source, target }) =>
        source.map((word): [string, string[]] => [word, target]),
      ),
    }),
    fetchMap({
      wordGraph,
      from: language,
      to: ENGLISH.code,
      rows: sentences.flatMap(({ source, target }) =>
        target.map((word): [string, string[]] => [word, source]),
      ),
    }),
  ])
  return joinMaps(fromSource, fromTarget)
}

const main = defineCommand({
  meta: {
    name: 'word-links',
    description:
      'Link the English words of our stories to their translations with word-graph.',
  },
  args: {
    'word-graph': {
      type: 'string',
      default: '../word-graph',
      description: 'Folder of the word-graph project, with its database built.',
    },
  },
  async run({ args }) {
    const wordGraph = resolve(args['word-graph'])
    if (!existsSync(join(wordGraph, 'data/words.sqlite'))) {
      throw new Error(
        `No word-graph database in ${wordGraph}. Pass --word-graph <folder>, and run pnpm build-database there.`,
      )
    }

    await mkdir(LINKS_FOLDER, { recursive: true })
    const stories = Map.groupBy(await loadStories(CORPUS_FOLDER), (story) => story.language)
    await Promise.all(
      [...stories].map(async ([code, own]) => {
        if (!existsSync(join(wordGraph, 'data', code))) {
          consola.warn(`${code}: word-graph does not have this language yet`)
          return
        }
        const links = await linkWords(listSentences(own, code), { language: code, wordGraph })
        const path = join(LINKS_FOLDER, `${code}.json`)
        await writeFile(path, `${JSON.stringify(links, null, 2)}\n`)
        consola.success(`${code}: ${Object.keys(links).length} words`)
      }),
    )
  },
})

void runMain(main)
