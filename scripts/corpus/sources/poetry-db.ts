import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

import * as v from 'valibot'

import type { CorpusSource } from '#scripts/corpus/corpus-source.ts'
import { collectionEntries } from '#scripts/corpus/corpus-source.ts'
import { requiredText } from '#scripts/corpus/field-schemas.ts'
import { buildStory, cleanText } from '#scripts/corpus/stories/build-story.ts'
import { CEFR_LEVELS } from '#shared/data/cefr-levels.ts'
import { SUPPORTED_LANGUAGES } from '#shared/data/languages.ts'
import type { LanguageCode, Story } from '#shared/types/corpus.ts'

const poemSchema = v.strictObject({
  id: v.pipe(v.string(), v.regex(/^[a-z0-9-]+$/)),
  /** As PoetryDB spells them. */
  title: requiredText,
  author: requiredText,
  level: v.picklist(CEFR_LEVELS.map((entry) => entry.code)),
})
const settingsSchema = v.strictObject({
  ...collectionEntries,
  poems: v.array(poemSchema),
})

const translationSchema = v.strictObject({ title: requiredText, lines: v.array(requiredText) })
const poemFileSchema = v.pipe(
  v.strictObject({
    /** English text, one phrase in each line. */
    lines: v.pipe(v.array(requiredText), v.minLength(1)),
    /** The same lines by language code. */
    translations: v.record(
      v.picklist(SUPPORTED_LANGUAGES.map((entry) => entry.code)),
      translationSchema,
    ),
  }),
  v.check(
    (poem) =>
      Object.values(poem.translations).every(
        (entry) => entry.lines.length === poem.lines.length,
      ),
    'A translation has another number of lines than the poem.',
  ),
)

type PoemSettings = v.InferOutput<typeof poemSchema>
type PoemFile = v.InferOutput<typeof poemFileSchema>

/** English poems in the public domain, with translations of our own. */
export class PoetryDb implements CorpusSource {
  readonly settings: v.InferOutput<typeof settingsSchema>
  private readonly folder: string

  constructor(settings: unknown, folder = resolve(import.meta.dirname, '../poems')) {
    this.settings = v.parse(settingsSchema, settings)
    this.folder = folder
  }

  /** Read the poems, which have a file each. */
  async load(): Promise<Story[]> {
    const stories = await Promise.all(
      this.settings.poems.map(async (poem) => {
        const json = await readFile(join(this.folder, `${poem.id}.json`), 'utf8')
        return this.buildStories(poem, v.parse(poemFileSchema, JSON.parse(json)))
      }),
    )
    return stories.flat()
  }

  private buildStories(poem: PoemSettings, file: PoemFile): Story[] {
    return SUPPORTED_LANGUAGES.flatMap((entry) => {
      const language = entry.code
      const translation = file.translations[language]
      const story = translation && this.buildStory({ poem, file, language, translation })
      return story ? [story] : []
    })
  }

  private buildStory(options: {
    poem: PoemSettings
    file: PoemFile
    language: LanguageCode
    translation: v.InferOutput<typeof translationSchema>
  }): Story | null {
    const { poem, file, language, translation } = options
    return buildStory({
      id: `${language}-poem-${poem.id}`,
      language,
      level: poem.level,
      title: cleanText(translation.title),
      sourceTitle: poem.title,
      summary: `A poem by ${poem.author}.`,
      source: {
        dataset: this.settings.dataset,
        license: 'CC-BY-4.0',
        attributionUrl: this.createUrl(poem),
      },
      pairs: file.lines.map((sourceText, index) => ({
        sourceText,
        targetText: translation.lines[index] ?? '',
      })),
    })
  }

  private createUrl(poem: PoemSettings): string {
    const search = [poem.author, poem.title].map(encodeURIComponent).join(';')
    return `${this.settings.attributionUrl}/author,title/${search}`
  }
}
