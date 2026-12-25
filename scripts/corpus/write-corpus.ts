import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import { consola } from 'consola'

import type { CorpusManifest, Story } from '../../shared/types/corpus.ts'
import { summarizeStory } from './build-manifest.ts'
import { findNewWords } from './new-words.ts'
import { buildWordIndex } from './word-index.ts'

interface WriteCorpusOptions {
  /** Folder to replace. */
  out: string
  /** Stories in list order. */
  stories: Story[]
  /** Languages and levels to write. */
  manifest: CorpusManifest
}

/** Replace `out` with the story files, level lists and word lists. */
export async function writeCorpus({
  out,
  stories,
  manifest,
}: WriteCorpusOptions): Promise<void> {
  await rm(out, { recursive: true, force: true })
  await writeJson(join(out, 'manifest.json'), manifest)

  for (const { code, levels, storyCount } of manifest.languages) {
    const levelStories = levels.map(({ level }) =>
      stories.filter((story) => story.language === code && story.level === level),
    )
    const newWords = findNewWords(levelStories.flat(), code)
    for (const [index, { level }] of levels.entries()) {
      const folder = join(out, code, level.toLowerCase())
      const own = levelStories[index] ?? []
      const items = own.map((story) => ({
        ...summarizeStory(story),
        newWords: newWords.get(story.id),
      }))
      await writeJson(join(folder, 'index.json'), items)
      for (const story of own) {
        await writeJson(join(folder, `${story.id}.json`), story, 0)
      }
    }

    const words = buildWordIndex(levelStories.flat(), code)
    await writeJson(join(out, code, 'words.json'), words, 0)
    consola.success(`${code}: ${storyCount} stories, ${words.words.length} words`)
  }
}

async function writeJson(path: string, payload: unknown, indent = 2): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(payload, null, indent)}\n`)
}
