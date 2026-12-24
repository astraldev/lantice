import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

import { defineCommand, runMain } from 'citty'
import { consola } from 'consola'
import { downloadTemplate } from 'giget'

import type { CefrLevel, Story } from '../shared/types/corpus.ts'
import { buildManifest, summarizeStory } from './corpus/build-manifest.ts'
import { parseGlobalStorybookPair } from './corpus/global-storybooks.ts'
import { MELOLINGUA_SOURCE, parseMeloLinguaStories } from './corpus/melo-lingua.ts'
import { SentenceSplitter } from './corpus/sentence-splitter.ts'
import { TokenPoints } from './corpus/token-points.ts'
import { buildWordIndex } from './corpus/word-index.ts'

/** One file per typed language, such as `en.jsonl`. */
const POINTS_FOLDER = resolve(import.meta.dirname, 'corpus/points')
/** Story lines longer than this split into parts. Matches `typing.pictureUpToChars` in the app. */
const SPLIT_ABOVE_CHARS = 140
const MELOLINGUA_URL = `${MELOLINGUA_SOURCE.attributionUrl}/resolve/main/stories.json`
const STORYBOOK_FOLDERS = [
  { language: 'ja', repository: 'global-asp', folder: 'ja' },
  { language: 'no', repository: 'global-asp', folder: 'nb' },
  { language: 'ar', repository: 'global-asp', folder: 'ar' },
  { language: 'es', repository: 'global-asp', folder: 'es' },
  { language: 'de', repository: 'global-asp', folder: 'de' },
  { language: 'fr', repository: 'sbc-source', folder: 'fr' },
]
/** Harder levels already have graded stories in these languages. */
const EASY_ONLY_LANGUAGES = new Set(['es', 'de', 'fr'])
const EASY_LEVELS = new Set<CefrLevel>(['A0', 'A1'])

async function loadMeloLingua(): Promise<Story[]> {
  const response = await fetch(MELOLINGUA_URL)
  if (!response.ok) {
    throw new Error(`MeloLingua did not load (${response.status}).`)
  }
  return parseMeloLinguaStories(await response.json())
}

async function loadStorybooks(): Promise<Story[]> {
  const root = await mkdtemp(join(tmpdir(), 'lantice-'))
  try {
    const repositories = ['global-asp', 'asp-source', 'sbc-source']
    await Promise.all(
      repositories.map((name) =>
        downloadTemplate(`github:global-asp/${name}#master`, { dir: join(root, name) }),
      ),
    )
    const englishFolder = join(root, 'asp-source', 'en')
    const englishFiles = new Map(
      (await readdir(englishFolder)).map((name) => [
        name.slice(0, 4),
        join(englishFolder, name),
      ]),
    )

    const stories = new Map<string, Story>()
    for (const { language, repository, folder } of STORYBOOK_FOLDERS) {
      const path = join(root, repository, folder)
      const names = await readdir(path)
      for (const name of names.filter((item) => /^\d{4}_.*\.md$/.test(item)).toSorted()) {
        const storyNumber = name.slice(0, 4)
        const englishFile = englishFiles.get(storyNumber)
        if (!englishFile) {
          continue
        }
        const story = parseGlobalStorybookPair({
          storyNumber,
          language,
          folderUrl: `https://github.com/global-asp/${repository}/tree/master/${folder}`,
          targetMarkdown: await readFile(join(path, name), 'utf8'),
          englishMarkdown: await readFile(englishFile, 'utf8'),
        })
        const isWanted =
          story && (EASY_LEVELS.has(story.level) || !EASY_ONLY_LANGUAGES.has(language))
        // A few stories have two translations, and the first one is kept.
        if (isWanted && !stories.has(story.id)) {
          stories.set(story.id, story)
        }
      }
    }
    return [...stories.values()]
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

/** Put the extensions from `corpus/points` on the words of each story, when there are any. */
async function loadPoints(stories: Story[]): Promise<Story[]> {
  if (!existsSync(POINTS_FOLDER)) {
    return stories
  }
  const names = (await readdir(POINTS_FOLDER)).filter((name) => name.endsWith('.jsonl'))
  let result = stories
  for (const name of names.toSorted()) {
    const jsonl = await readFile(join(POINTS_FOLDER, name), 'utf8')
    result = TokenPoints.parse(jsonl, basename(name, '.jsonl')).applyTo(result)
  }
  return result
}

/** Average words in a sentence. Lists start with the easiest story. */
function measureSentence(story: Story): number {
  return story.wordCount / story.sentences.length
}

async function writeJson(path: string, payload: unknown, indent = 2): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(payload, null, indent)}\n`)
}

const main = defineCommand({
  meta: {
    name: 'corpus',
    description: 'Download open-licensed stories and write them to public/corpus.',
  },
  args: {
    out: { type: 'string', default: 'public/corpus', description: 'Folder to write to.' },
  },
  async run({ args }) {
    const out = resolve(args.out)
    const splitter = new SentenceSplitter(SPLIT_ABOVE_CHARS)
    const stories = await loadPoints(
      (await Promise.all([loadMeloLingua(), loadStorybooks()]))
        .flat()
        .toSorted(
          (a, b) => measureSentence(a) - measureSentence(b) || a.id.localeCompare(b.id),
        )
        .map((story) => splitter.split(story)),
    )
    const manifest = buildManifest(stories)

    await rm(out, { recursive: true, force: true })
    await writeJson(join(out, 'manifest.json'), manifest)
    for (const { code, levels, storyCount } of manifest.languages) {
      const own = levels.map(({ level }) =>
        stories.filter((story) => story.language === code && story.level === level),
      )
      for (const [index, { level }] of levels.entries()) {
        const folder = join(out, code, level.toLowerCase())
        const levelStories = own[index] ?? []
        await writeJson(join(folder, 'index.json'), levelStories.map(summarizeStory))
        for (const story of levelStories) {
          await writeJson(join(folder, `${story.id}.json`), story, 0)
        }
      }
      const words = buildWordIndex(own.flat(), code)
      await writeJson(join(out, code, 'words.json'), words, 0)
      consola.success(`${code}: ${storyCount} stories, ${words.words.length} words`)
    }
  },
})

void runMain(main)
