import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { defineCommand, runMain } from 'citty'
import { consola } from 'consola'
import { downloadTemplate } from 'giget'

import type { Story } from '../shared/types/corpus.ts'
import { buildManifest, summarizeStory } from './corpus/build-manifest.ts'
import { parseGlobalStorybookPair } from './corpus/global-storybooks.ts'
import { MELOLINGUA_SOURCE, parseMeloLinguaStories } from './corpus/melo-lingua.ts'
import { buildWordIndex } from './corpus/word-index.ts'

const MELOLINGUA_URL = `${MELOLINGUA_SOURCE.attributionUrl}/resolve/main/stories.json`
const STORYBOOK_FOLDERS = [
  { language: 'ja', folder: 'ja' },
  { language: 'no', folder: 'nb' },
  { language: 'ar', folder: 'ar' },
]

async function loadMeloLingua(): Promise<Story[]> {
  const response = await fetch(MELOLINGUA_URL)
  if (!response.ok) {
    throw new Error(`MeloLingua did not load (${response.status}).`)
  }
  return parseMeloLinguaStories(await response.json())
}

async function loadStorybooks(): Promise<Story[]> {
  const root = await mkdtemp(join(tmpdir(), 'language-practice-'))
  try {
    const [translations, english] = await Promise.all([
      downloadTemplate('github:global-asp/global-asp#master', { dir: join(root, 'target') }),
      downloadTemplate('github:global-asp/asp-source/en#master', { dir: join(root, 'en') }),
    ])
    const englishFiles = new Map(
      (await readdir(english.dir)).map((name) => [name.slice(0, 4), join(english.dir, name)]),
    )

    const stories: Story[] = []
    for (const { language, folder } of STORYBOOK_FOLDERS) {
      const names = await readdir(join(translations.dir, folder))
      for (const name of names.filter((item) => /^\d{4}_.*\.md$/.test(item)).toSorted()) {
        const storyNumber = name.slice(0, 4)
        const englishFile = englishFiles.get(storyNumber)
        if (!englishFile) {
          continue
        }
        const story = parseGlobalStorybookPair({
          storyNumber,
          language,
          folder,
          targetMarkdown: await readFile(join(translations.dir, folder, name), 'utf8'),
          englishMarkdown: await readFile(englishFile, 'utf8'),
        })
        if (story) {
          stories.push(story)
        }
      }
    }
    return stories
  } finally {
    await rm(root, { recursive: true, force: true })
  }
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
    const stories = (await Promise.all([loadMeloLingua(), loadStorybooks()]))
      .flat()
      .toSorted((a, b) => a.id.localeCompare(b.id))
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
          await writeJson(join(folder, `${story.id}.json`), story)
        }
      }
      const words = buildWordIndex(own.flat(), code)
      await writeJson(join(out, code, 'words.json'), words, 0)
      consola.success(`${code}: ${storyCount} stories, ${words.words.length} words`)
    }
  },
})

void runMain(main)
