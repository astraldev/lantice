import * as v from 'valibot'

import type { CorpusSource } from '#scripts/corpus/corpus-source.ts'
import { collectionEntries } from '#scripts/corpus/corpus-source.ts'
import { httpsUrl, requiredText } from '#scripts/corpus/field-schemas.ts'
import { buildStory, cleanText } from '#scripts/corpus/stories/build-story.ts'
import { CEFR_LEVELS } from '#shared/data/cefr-levels.ts'
import { SUPPORTED_LANGUAGES } from '#shared/data/languages.ts'
import type { Story } from '#shared/types/corpus.ts'

const LICENSE_PATTERN = /^(?:CC[ -]BY(?:-NC)?[ -]4\.0|CC0-1\.0)$/

const settingsSchema = v.strictObject({ ...collectionEntries, downloadUrl: httpsUrl })

const datasetSchema = v.array(
  v.object({
    id: requiredText,
    title: requiredText,
    subtitle: v.nullish(v.string(), ''),
    language: v.object({ code: v.pipe(requiredText, v.toLowerCase()) }),
    cefr_level: v.picklist(CEFR_LEVELS.map((entry) => entry.code)),
    canonical_url: v.nullish(v.string(), ''),
    summary: v.nullish(v.string(), ''),
    sentences: v.pipe(
      v.array(v.object({ id: v.string(), text: requiredText, translation: requiredText })),
      v.minLength(1),
    ),
    vocabulary: v.optional(
      v.array(
        v.object({
          surface: v.string(),
          lemma: v.nullish(v.string()),
          translation: v.string(),
          sentence_id: v.nullish(v.string()),
        }),
      ),
      [],
    ),
    pre_reading_vocabulary: v.optional(
      v.array(v.object({ word: v.string(), translation: v.string() })),
      [],
    ),
    license: requiredText,
  }),
)

type RawStory = v.InferOutput<typeof datasetSchema>[number]

/** Graded stories that come as one JSON file. */
export class MeloLingua implements CorpusSource {
  readonly settings: v.InferOutput<typeof settingsSchema>

  constructor(settings: unknown) {
    this.settings = v.parse(settingsSchema, settings)
  }

  async load(): Promise<Story[]> {
    const response = await fetch(this.settings.downloadUrl)
    if (!response.ok) {
      throw new Error(`MeloLingua did not load (${response.status}).`)
    }
    return this.parse(await response.json())
  }

  /** Validate the dataset and keep the stories in supported languages. */
  parse(rawInput: unknown): Story[] {
    const codes = new Set<string>(SUPPORTED_LANGUAGES.map((entry) => entry.code))
    return v
      .parse(datasetSchema, rawInput)
      .filter((raw) => codes.has(raw.language.code))
      .map((raw) => this.parseStory(raw))
  }

  private parseStory(raw: RawStory): Story {
    if (!LICENSE_PATTERN.test(raw.license)) {
      throw new Error(`Story "${raw.id}" uses unsupported license "${raw.license}".`)
    }
    const title = cleanText(raw.title)
    const story = buildStory({
      id: raw.id,
      language: raw.language.code,
      level: raw.cefr_level,
      title,
      sourceTitle: cleanText(raw.subtitle) || title,
      summary: cleanText(raw.summary),
      source: {
        dataset: this.settings.dataset,
        license: raw.license.replaceAll(' ', '-'),
        attributionUrl: raw.canonical_url.startsWith('https://')
          ? raw.canonical_url
          : this.settings.attributionUrl,
      },
      pairs: raw.sentences.map((sentence) => ({
        sourceText: sentence.translation,
        targetText: sentence.text,
        vocab: raw.vocabulary.filter((item) => item.sentence_id === sentence.id),
      })),
      storyVocab: [
        ...raw.vocabulary,
        ...raw.pre_reading_vocabulary.map((item) => ({ ...item, surface: item.word })),
      ],
    })
    if (!story) {
      throw new Error(`Story "${raw.id}" has no sentences to type.`)
    }
    return story
  }
}
