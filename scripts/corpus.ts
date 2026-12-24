import { readdir, readFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

import { defineCommand, runMain } from 'citty'
import * as v from 'valibot'

import { STORY_LINE_MAX_CHARS } from '../shared/data/story-lines.ts'
import type { Story } from '../shared/types/corpus.ts'
import { buildManifest } from './corpus/build-manifest.ts'
import type { CorpusSource } from './corpus/corpus-source.ts'
import { corpusSettingsSchema } from './corpus/corpus-source.ts'
import settingsJson from './corpus/manifest.json' with { type: 'json' }
import { SentenceSplitter } from './corpus/sentence-splitter.ts'
import { GlobalStorybooks } from './corpus/sources/global-storybooks.ts'
import { MeloLingua } from './corpus/sources/melo-lingua.ts'
import { TokenPoints } from './corpus/token-points.ts'
import { writeCorpus } from './corpus/write-corpus.ts'

/** One file per typed language, such as `en.jsonl`. */
const POINTS_FOLDER = resolve(import.meta.dirname, 'corpus/points')

/** The stories without the ones in `ids`. Throws when an id matches no story. */
function leaveOut(stories: Story[], ids: string[]): Story[] {
  const known = new Set(stories.map((story) => story.id))
  const missing = ids.find((id) => !known.has(id))
  if (missing) {
    throw new Error(`manifest.json leaves out a story that does not exist: ${missing}`)
  }
  const excluded = new Set(ids)
  return stories.filter((story) => !excluded.has(story.id))
}

async function addPoints(stories: Story[]): Promise<Story[]> {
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
    const sources: CorpusSource[] = [
      new MeloLingua(settings.sources.meloLingua),
      new GlobalStorybooks(settings.sources.globalStorybooks),
    ]
    const splitter = new SentenceSplitter(STORY_LINE_MAX_CHARS)

    const loaded = (await Promise.all(sources.map((source) => source.load()))).flat()
    const split = leaveOut(loaded, settings.poorTranslations)
      .toSorted((a, b) => measureSentence(a) - measureSentence(b) || a.id.localeCompare(b.id))
      .map((story) => splitter.split(story))
    const stories = await addPoints(split)

    await writeCorpus({
      out: resolve(args.out),
      stories,
      manifest: buildManifest(stories, sources),
    })
  },
})

void runMain(main)
