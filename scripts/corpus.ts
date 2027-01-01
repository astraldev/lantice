import { readdir, readFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

import { defineCommand, runMain } from 'citty'
import * as v from 'valibot'

import { STORY_LINE_MAX_CHARS } from '#shared/data/corpus/story-lines.ts'
import type { Story } from '#shared/types/corpus.ts'

import type { CorpusSource, CorpusSourceClass } from './corpus/corpus-source.ts'
import { corpusSettingsSchema } from './corpus/corpus-source.ts'
import settingsJson from './corpus/manifest.json' with { type: 'json' }
import { buildManifest } from './corpus/output/build-manifest.ts'
import { writeCorpus } from './corpus/output/write-corpus.ts'
import { GlobalStorybooks } from './corpus/sources/global-storybooks/global-storybooks.ts'
import { MeloLingua } from './corpus/sources/melo-lingua.ts'
import { PoetryDb } from './corpus/sources/poetry-db.ts'
import { LinkedWords } from './corpus/stories/linked-words.ts'
import { SentenceSplitter } from './corpus/stories/sentence-splitter.ts'
import { TokenPoints } from './corpus/stories/token-points.ts'

/** Story sources by their name in `manifest.json`. A new source needs an entry in both. */
const SOURCES = new Map<string, CorpusSourceClass>([
  ['meloLingua', MeloLingua],
  ['globalStorybooks', GlobalStorybooks],
  ['poetryDb', PoetryDb],
])

function createSource(entry: [string, unknown]): CorpusSource {
  const [name, settings] = entry
  const Source = SOURCES.get(name)
  if (!Source) {
    throw new Error(`manifest.json names a source that does not exist: ${name}`)
  }
  return new Source(settings)
}

/** Remove the stories in `ids`. Throws when an id matches no story. */
function leaveOut(stories: Story[], ids: string[]): Story[] {
  const known = new Set(stories.map((story) => story.id))
  const missing = ids.find((id) => !known.has(id))
  if (missing) {
    throw new Error(`manifest.json leaves out a story that does not exist: ${missing}`)
  }
  const excluded = new Set(ids)
  return stories.filter((story) => !excluded.has(story.id))
}

/** Add the points of every typed language. Each has a file, such as `en.jsonl`. */
async function addPoints(stories: Story[]): Promise<Story[]> {
  const folder = resolve(import.meta.dirname, 'corpus/points')
  const names = (await readdir(folder)).filter((name) => name.endsWith('.jsonl'))
  let result = stories
  for (const name of names.toSorted()) {
    const jsonl = await readFile(join(folder, name), 'utf8')
    result = TokenPoints.parse(jsonl, basename(name, '.jsonl')).applyTo(result)
  }
  return result
}

/** Add the translation of each English word, for the languages that have a file of links. */
async function addLinks(stories: Story[]): Promise<Story[]> {
  const folder = resolve(import.meta.dirname, 'corpus/links')
  let result = stories
  for (const name of (await readdir(folder)).toSorted()) {
    const json = await readFile(join(folder, name), 'utf8')
    result = LinkedWords.parse(json, basename(name, '.json')).applyTo(result)
  }
  return result
}

/**
 * Compute the average number of words per sentence. Lists are sorted by it, easiest story
 * first.
 */
function measureSentence(story: Story): number {
  return story.wordCount / story.sentences.length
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
    const settings = v.parse(corpusSettingsSchema, settingsJson)
    const sources = Object.entries(settings.sources).map(createSource)
    const splitter = new SentenceSplitter(STORY_LINE_MAX_CHARS)

    const loaded = (await Promise.all(sources.map((source) => source.load()))).flat()
    const split = leaveOut(loaded, settings.poorTranslations)
      .toSorted((a, b) => measureSentence(a) - measureSentence(b) || a.id.localeCompare(b.id))
      .map((story) => splitter.split(story))
    const stories = await addLinks(await addPoints(split))

    await writeCorpus({
      out: resolve(args.out),
      stories,
      manifest: buildManifest(stories, sources),
    })
  },
})

void runMain(main)
