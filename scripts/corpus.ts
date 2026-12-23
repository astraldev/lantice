import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'

import { defineCommand, runMain } from 'citty'
import { consola } from 'consola'

import type { CorpusLevelIndex, CorpusManifest, Story } from '../shared/types/corpus.ts'
import {
  buildCorpusArtifacts,
  parseMeloLinguaStories,
} from '../shared/utils/corpusTransform.ts'
import { parseGlobalStorybookPair } from '../shared/utils/globalStorybooksTransform.ts'
import { buildWordIndex } from './wordIndex.ts'

const execFileAsync = promisify(execFile)

const MELOLINGUA_DATASET_URL =
  'https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories/resolve/main/stories.json'
const GLOBAL_ASP_REPO_URL = 'https://github.com/global-asp/global-asp.git'
const ASP_SOURCE_REPO_URL = 'https://github.com/global-asp/asp-source.git'
const DEFAULT_OUTPUT_DIR = 'public/corpus'

const GLOBAL_STORYBOOKS_LANGUAGES = [
  { language: 'ja', sourceDirCode: 'ja' },
  { language: 'no', sourceDirCode: 'nb' },
  { language: 'ar', sourceDirCode: 'ar' },
] as const

const STORY_FILE_PATTERN = /^(\d{4})_.*\.md$/

async function loadMeloLinguaDataset(options: {
  input?: string
  url: string
}): Promise<unknown> {
  if (options.input) {
    const filePath = resolve(options.input)
    consola.info(`Reading MeloLingua dataset from ${filePath}`)
    const contents = await readFile(filePath, 'utf8')
    return JSON.parse(contents)
  }

  consola.info(`Fetching MeloLingua dataset from ${options.url}`)
  const response = await fetch(options.url)
  if (!response.ok) {
    throw new Error(
      `Failed to fetch MeloLingua dataset (${response.status} ${response.statusText}).`,
    )
  }
  return response.json()
}

async function sparseCloneRepo(options: {
  url: string
  destination: string
  directories: string[]
}): Promise<void> {
  await execFileAsync('git', [
    'clone',
    '--depth',
    '1',
    '--filter=blob:none',
    '--sparse',
    options.url,
    options.destination,
  ])
  await execFileAsync('git', [
    '-C',
    options.destination,
    'sparse-checkout',
    'set',
    ...options.directories,
  ])
}

async function loadGlobalStorybooksStories(options: {
  globalAspDir?: string
  aspSourceDir?: string
}): Promise<Story[]> {
  let tempRoot: string | null = null
  let globalAspRoot = options.globalAspDir ? resolve(options.globalAspDir) : ''
  let aspSourceRoot = options.aspSourceDir ? resolve(options.aspSourceDir) : ''

  try {
    if (!globalAspRoot || !aspSourceRoot) {
      tempRoot = await mkdtemp(join(tmpdir(), 'language-practice-gasp-'))
      if (!globalAspRoot) {
        globalAspRoot = join(tempRoot, 'global-asp')
        consola.info(
          `Sparse-cloning Global Storybooks translations from ${GLOBAL_ASP_REPO_URL}`,
        )
        await sparseCloneRepo({
          url: GLOBAL_ASP_REPO_URL,
          destination: globalAspRoot,
          directories: GLOBAL_STORYBOOKS_LANGUAGES.map((item) => item.sourceDirCode),
        })
      }
      if (!aspSourceRoot) {
        aspSourceRoot = join(tempRoot, 'asp-source')
        consola.info(
          `Sparse-cloning Global Storybooks English source from ${ASP_SOURCE_REPO_URL}`,
        )
        await sparseCloneRepo({
          url: ASP_SOURCE_REPO_URL,
          destination: aspSourceRoot,
          directories: ['en'],
        })
      }
    }

    const englishDir = join(aspSourceRoot, 'en')
    const englishEntries = await readdir(englishDir)
    const englishFilesByNumber = new Map<string, string>()

    for (const filename of englishEntries) {
      const match = STORY_FILE_PATTERN.exec(filename)
      if (match?.[1]) {
        englishFilesByNumber.set(match[1], join(englishDir, filename))
      }
    }

    const stories: Story[] = []

    for (const target of GLOBAL_STORYBOOKS_LANGUAGES) {
      const targetDir = join(globalAspRoot, target.sourceDirCode)
      const targetEntries = (await readdir(targetDir)).toSorted((a, b) => a.localeCompare(b))

      for (const filename of targetEntries) {
        const match = STORY_FILE_PATTERN.exec(filename)
        if (!match?.[1]) continue

        const storyNumber = match[1]
        const englishPath = englishFilesByNumber.get(storyNumber)
        if (!englishPath) continue

        const [targetMarkdown, englishMarkdown] = await Promise.all([
          readFile(join(targetDir, filename), 'utf8'),
          readFile(englishPath, 'utf8'),
        ])

        const story = parseGlobalStorybookPair({
          storyNumber,
          language: target.language,
          sourceDirCode: target.sourceDirCode,
          targetMarkdown,
          englishMarkdown,
        })
        if (story) stories.push(story)
      }
    }

    return stories
  } finally {
    if (tempRoot) {
      await rm(tempRoot, { recursive: true, force: true })
    }
  }
}

async function writeJsonFile(filePath: string, payload: unknown): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

async function readJsonFile<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, 'utf8'))
}

/** Write each language's dictionary word list from the stories already in the corpus. */
async function writeWordIndexes(outDir: string): Promise<void> {
  const manifest = await readJsonFile<CorpusManifest>(resolve(outDir, 'manifest.json'))

  for (const language of manifest.languages) {
    const stories: Story[] = []
    for (const band of language.levels) {
      const levelDir = resolve(outDir, language.code, band.level.toLowerCase())
      const level = await readJsonFile<CorpusLevelIndex>(resolve(levelDir, 'index.json'))
      for (const item of level.stories) {
        stories.push(await readJsonFile<Story>(resolve(levelDir, `${item.id}.json`)))
      }
    }
    const index = buildWordIndex(stories, language.code)
    await writeFile(
      resolve(outDir, language.code, 'words.json'),
      `${JSON.stringify(index)}\n`,
      'utf8',
    )
    consola.success(`${language.name}: ${index.words.length} words`)
  }
}

const wordsCommand = defineCommand({
  meta: {
    name: 'words',
    description: 'Rebuild the dictionary word lists from the stories in public/corpus.',
  },
  args: {
    out: {
      type: 'string',
      default: DEFAULT_OUTPUT_DIR,
      description: 'Corpus directory to read stories from and write word lists to.',
    },
  },
  async run(context) {
    await writeWordIndexes(resolve(context.args.out))
  },
})

const buildCommand = defineCommand({
  meta: {
    name: 'build',
    description:
      'Source open-licensed stories for French, Japanese, Norwegian, Spanish, German, and Arabic, tokenize them, and emit organized static JSON under public/corpus.',
  },
  args: {
    melolingua: {
      type: 'string',
      description: 'Path to a local MeloLingua stories.json file (skips Hugging Face fetch).',
    },
    globalAsp: {
      type: 'string',
      description: 'Path to a local global-asp/global-asp checkout (skips GitHub clone).',
    },
    aspSource: {
      type: 'string',
      description: 'Path to a local global-asp/asp-source checkout (skips GitHub clone).',
    },
    url: {
      type: 'string',
      default: MELOLINGUA_DATASET_URL,
      description: 'Remote URL to fetch MeloLingua stories.json when --melolingua is omitted.',
    },
    out: {
      type: 'string',
      default: DEFAULT_OUTPUT_DIR,
      description: 'Output directory for organized static corpus JSON files.',
    },
  },
  async run(context) {
    const outDir = resolve(context.args.out)

    const [rawMeloLingua, globalStorybooksStories] = await Promise.all([
      loadMeloLinguaDataset({
        input: context.args.melolingua,
        url: context.args.url,
      }),
      loadGlobalStorybooksStories({
        globalAspDir: context.args.globalAsp,
        aspSourceDir: context.args.aspSource,
      }),
    ])

    const meloLinguaStories = parseMeloLinguaStories(rawMeloLingua)
    const allStories = [...meloLinguaStories, ...globalStorybooksStories]
    const artifacts = buildCorpusArtifacts({ stories: allStories })

    await rm(outDir, { recursive: true, force: true })
    await mkdir(outDir, { recursive: true })

    await writeJsonFile(resolve(outDir, 'manifest.json'), artifacts.manifest)

    for (const [relPath, indexPayload] of Object.entries(artifacts.levelIndexes)) {
      await writeJsonFile(resolve(outDir, relPath), indexPayload)
    }

    for (const [relPath, storyPayload] of Object.entries(artifacts.stories)) {
      await writeJsonFile(resolve(outDir, relPath), storyPayload)
    }

    await writeWordIndexes(outDir)

    consola.success(
      `Generated ${artifacts.manifest.totalStories} stories across ${artifacts.manifest.languages.length} languages in ${outDir}`,
    )

    for (const lang of artifacts.manifest.languages) {
      const bands = lang.levels.map((entry) => `${entry.level}:${entry.storyCount}`).join('  ')
      consola.log(
        `  ${lang.code} (${lang.name.padEnd(9)}) -> ${String(lang.storyCount).padStart(2)} stories  [${bands}]`,
      )
    }
  },
})

const main = defineCommand({
  meta: {
    name: 'corpus',
    description: 'Static open-dataset corpus pipeline for Language Practice.',
  },
  subCommands: {
    build: buildCommand,
    words: wordsCommand,
  },
})

void runMain(main)
