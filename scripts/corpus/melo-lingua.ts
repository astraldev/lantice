import * as v from 'valibot'

import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '../../shared/data/languages.ts'
import type { Story, StorySource } from '../../shared/types/corpus.ts'
import { buildStory, cleanText } from './build-story.ts'

/** Collection credit, before each story's own page. */
export const MELOLINGUA_SOURCE: StorySource = {
  dataset: 'MeloLingua CEFR-Graded Multilingual Stories',
  license: 'CC-BY-NC-4.0',
  attributionUrl:
    'https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories',
}

const LICENSE_PATTERN = /^(?:CC[ -]BY(?:-NC)?[ -]4\.0|CC0-1\.0)$/

const requiredText = v.pipe(v.string(), v.trim(), v.minLength(1))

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

/** Validate the MeloLingua dataset and keep the stories in supported languages. */
export function parseMeloLinguaStories(rawInput: unknown): Story[] {
  const codes = new Set(SUPPORTED_LANGUAGES.map((entry) => entry.code))
  return v
    .parse(datasetSchema, rawInput)
    .filter((raw) => codes.has(raw.language.code))
    .map(parseStory)
}

function parseStory(raw: RawStory): Story {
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
      dataset: MELOLINGUA_SOURCE.dataset,
      license: raw.license.replaceAll(' ', '-'),
      attributionUrl: raw.canonical_url.startsWith('https://')
        ? raw.canonical_url
        : MELOLINGUA_SOURCE.attributionUrl,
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
