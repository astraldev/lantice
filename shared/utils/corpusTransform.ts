import * as v from 'valibot'

import { SUPPORTED_LANGUAGES } from '../data/languages.ts'
import type {
  AlignedSentence,
  CefrLevel,
  CorpusLanguageManifest,
  CorpusLevelIndex,
  CorpusLevelManifest,
  CorpusManifest,
  Story,
  StoryListItem,
  StorySource,
} from '../types/corpus.ts'
import { tokenizeSentence } from './tokenizeSentence.ts'
import type { VocabGlossEntry } from './tokenizeSentence.ts'

/** Transformed static JSON artifacts ready to be written under `public/corpus/`. */
export interface CorpusBuildArtifacts {
  /** Top-level manifest written to `public/corpus/manifest.json`. */
  manifest: CorpusManifest
  /** Per-level index payloads keyed by relative path (`<lang>/<level>/index.json`). */
  levelIndexes: Record<string, CorpusLevelIndex>
  /** Normalized story payloads keyed by relative path (`<lang>/<level>/<storyId>.json`). */
  stories: Record<string, Story>
}

/** Options controlling corpus artifact generation. */
export interface BuildCorpusOptions {
  /** Parsed and normalized stories to organize. */
  stories: Story[]
  /** Optional deterministic ISO timestamp for manifest generation. */
  generatedAt?: string
}

const MELOLINGUA_DATASET_NAME = 'MeloLingua CEFR-Graded Multilingual Stories'
const MELOLINGUA_DATASET_URL =
  'https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories'
const CORPUS_SCHEMA_VERSION = '1.0.0'
const SENTENCES_PER_PARAGRAPH = 3

const CEFR_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2']

const ALLOWED_LICENSES: Record<string, string> = {
  'CC BY-NC 4.0': 'CC-BY-NC-4.0',
  'CC-BY-NC-4.0': 'CC-BY-NC-4.0',
  'CC BY 4.0': 'CC-BY-4.0',
  'CC-BY-4.0': 'CC-BY-4.0',
  'CC0-1.0': 'CC0-1.0',
}

const rawSentenceSchema = v.object({
  id: v.string(),
  text: v.pipe(v.string(), v.trim(), v.minLength(1)),
  translation: v.pipe(v.string(), v.trim(), v.minLength(1)),
})

const rawVocabSchema = v.object({
  surface: v.string(),
  lemma: v.optional(v.nullable(v.string())),
  translation: v.string(),
  sentence_id: v.optional(v.nullable(v.string())),
})

const rawPreReadingVocabSchema = v.object({
  word: v.string(),
  translation: v.string(),
})

const rawMeloLinguaStorySchema = v.object({
  id: v.pipe(v.string(), v.trim(), v.minLength(1)),
  title: v.pipe(v.string(), v.trim(), v.minLength(1)),
  subtitle: v.optional(v.nullable(v.string())),
  language: v.object({
    code: v.pipe(v.string(), v.trim(), v.minLength(2)),
    name: v.pipe(v.string(), v.trim(), v.minLength(1)),
    script: v.optional(v.nullable(v.string())),
  }),
  cefr_level: v.picklist(['A1', 'A2', 'B1', 'B2']),
  canonical_url: v.optional(v.nullable(v.string())),
  summary: v.optional(v.nullable(v.string())),
  reading_minutes: v.optional(v.nullable(v.number())),
  word_count: v.optional(v.nullable(v.number())),
  sentences: v.pipe(v.array(rawSentenceSchema), v.minLength(1)),
  vocabulary: v.optional(v.array(rawVocabSchema)),
  pre_reading_vocabulary: v.optional(v.array(rawPreReadingVocabSchema)),
  license: v.pipe(v.string(), v.trim(), v.minLength(1)),
})

const rawMeloLinguaDatasetSchema = v.array(rawMeloLinguaStorySchema)

type RawMeloLinguaStory = v.InferOutput<typeof rawMeloLinguaStorySchema>

function normalizeLicense(rawLicense: string, storyId: string): string {
  const normalized = ALLOWED_LICENSES[rawLicense.trim()]
  if (!normalized) {
    throw new Error(`Story "${storyId}" uses unsupported license "${rawLicense}".`)
  }
  return normalized
}

function collectVocabEntries(raw: RawMeloLinguaStory): {
  bySentenceId: Map<string, VocabGlossEntry[]>
  storyVocab: VocabGlossEntry[]
} {
  const bySentenceId = new Map<string, VocabGlossEntry[]>()
  const storyVocab: VocabGlossEntry[] = []

  for (const item of raw.vocabulary ?? []) {
    const entry: VocabGlossEntry = {
      surface: item.surface,
      lemma: item.lemma ?? undefined,
      translation: item.translation,
    }
    storyVocab.push(entry)

    if (item.sentence_id) {
      const scoped = bySentenceId.get(item.sentence_id) ?? []
      scoped.push(entry)
      bySentenceId.set(item.sentence_id, scoped)
    }
  }

  for (const item of raw.pre_reading_vocabulary ?? []) {
    storyVocab.push({
      surface: item.word,
      translation: item.translation,
    })
  }

  return { bySentenceId, storyVocab }
}

function transformRawStory(raw: RawMeloLinguaStory): Story {
  const languageCode = raw.language.code.toLowerCase()
  const catalogEntry = SUPPORTED_LANGUAGES.find((entry) => entry.code === languageCode)
  const license = normalizeLicense(raw.license, raw.id)
  const { bySentenceId, storyVocab } = collectVocabEntries(raw)

  const sentences: AlignedSentence[] = []
  let tokenCount = 0

  for (const rawSentence of raw.sentences) {
    const sentenceIndex = sentences.length
    const tokens = tokenizeSentence({
      text: rawSentence.text,
      language: languageCode,
      sentenceVocab: bySentenceId.get(rawSentence.id),
      storyVocab,
    })
    if (tokens.length === 0) continue

    tokenCount += tokens.length
    sentences.push({
      index: sentenceIndex,
      paragraphIndex: Math.floor(sentenceIndex / SENTENCES_PER_PARAGRAPH),
      sourceText: rawSentence.translation.normalize('NFC').trim(),
      targetText: rawSentence.text.normalize('NFC').trim(),
      tokens,
    })
  }

  if (sentences.length === 0) {
    throw new Error(`Story "${raw.id}" produced zero playable sentences.`)
  }

  const title = raw.title.normalize('NFC').trim()
  const subtitle = raw.subtitle?.normalize('NFC').trim()
  const summary = raw.summary?.normalize('NFC').trim()
  const attributionUrl = raw.canonical_url?.startsWith('https://')
    ? raw.canonical_url
    : MELOLINGUA_DATASET_URL

  const story: Story = {
    id: raw.id.trim(),
    language: languageCode,
    languageLabel: catalogEntry?.name ?? raw.language.name.normalize('NFC').trim(),
    dir: catalogEntry?.dir ?? 'ltr',
    level: raw.cefr_level,
    title,
    sourceTitle: subtitle || title,
    sentences,
    wordCount: tokenCount,
    source: {
      dataset: MELOLINGUA_DATASET_NAME,
      license,
      attributionUrl,
    },
  }

  if (summary) story.summary = summary
  if (raw.reading_minutes && raw.reading_minutes > 0) {
    story.readingMinutes = raw.reading_minutes
  }
  if (catalogEntry && catalogEntry.accents.length > 0) {
    story.accents = [...catalogEntry.accents]
  }

  return story
}

/** Validate and transform raw MeloLingua dataset JSON into normalized playable stories. */
export function parseMeloLinguaStories(rawInput: unknown): Story[] {
  const parsed = v.parse(rawMeloLinguaDatasetSchema, rawInput)
  const supportedCodes = new Set(SUPPORTED_LANGUAGES.map((entry) => entry.code))
  const seenIds = new Set<string>()
  const stories: Story[] = []

  for (const rawStory of parsed) {
    if (!supportedCodes.has(rawStory.language.code.toLowerCase())) continue
    const story = transformRawStory(rawStory)
    if (seenIds.has(story.id)) {
      throw new Error(`Duplicate story identifier "${story.id}" in dataset.`)
    }
    seenIds.add(story.id)
    stories.push(story)
  }

  return stories
}

/** Organize normalized stories into static manifest, level index, and story file payloads. */
export function buildCorpusArtifacts(options: BuildCorpusOptions): CorpusBuildArtifacts {
  const levelIndexes: Record<string, CorpusLevelIndex> = {}
  const stories: Record<string, Story> = {}
  const grouped = new Map<string, Map<CefrLevel, Story[]>>()

  for (const story of options.stories) {
    const byLevel = grouped.get(story.language) ?? new Map<CefrLevel, Story[]>()
    const bucket = byLevel.get(story.level) ?? []
    bucket.push(story)
    byLevel.set(story.level, bucket)
    grouped.set(story.language, byLevel)
  }

  const languageOrder = SUPPORTED_LANGUAGES.map((entry) => entry.code)
  const sortedCodes = [...grouped.keys()].toSorted((a, b) => {
    const indexA = languageOrder.indexOf(a)
    const indexB = languageOrder.indexOf(b)
    if (indexA !== -1 && indexB !== -1) return indexA - indexB
    if (indexA !== -1) return -1
    if (indexB !== -1) return 1
    return a.localeCompare(b)
  })

  const manifestLanguages: CorpusLanguageManifest[] = []
  const sourceMap = new Map<string, StorySource>()

  for (const code of sortedCodes) {
    const byLevel = grouped.get(code)
    if (!byLevel) continue

    const catalog = SUPPORTED_LANGUAGES.find((entry) => entry.code === code)
    const levelManifests: CorpusLevelManifest[] = []
    let languageStoryCount = 0
    let fallbackLanguageLabel = code.toUpperCase()

    for (const level of CEFR_ORDER) {
      const levelStories = byLevel.get(level)
      if (!levelStories || levelStories.length === 0) continue

      const sortedStories = levelStories.toSorted((a, b) => a.id.localeCompare(b.id))
      const levelSlug = level.toLowerCase()
      const indexRelPath = `${code}/${levelSlug}/index.json`
      const listItems: StoryListItem[] = []
      let levelWordCount = 0

      for (const story of sortedStories) {
        fallbackLanguageLabel = story.languageLabel
        const storyRelPath = `${code}/${levelSlug}/${story.id}.json`
        stories[storyRelPath] = story
        levelWordCount += story.wordCount

        const sourceKey = `${story.source.dataset}:${story.source.license}`
        if (!sourceMap.has(sourceKey)) {
          const isMeloLingua = story.source.dataset === MELOLINGUA_DATASET_NAME
          sourceMap.set(sourceKey, {
            dataset: story.source.dataset,
            license: story.source.license,
            attributionUrl: isMeloLingua
              ? MELOLINGUA_DATASET_URL
              : 'https://github.com/global-asp/global-asp',
          })
        }

        listItems.push({
          id: story.id,
          language: story.language,
          languageLabel: story.languageLabel,
          dir: story.dir ?? catalog?.dir ?? 'ltr',
          level: story.level,
          title: story.title,
          sourceTitle: story.sourceTitle,
          summary: story.summary ?? '',
          sentenceCount: story.sentences.length,
          wordCount: story.wordCount,
          readingMinutes: story.readingMinutes ?? 1,
          storyPath: `/corpus/${storyRelPath}`,
        })
      }

      levelIndexes[indexRelPath] = {
        language: code,
        languageLabel: catalog?.name ?? fallbackLanguageLabel,
        dir: catalog?.dir ?? 'ltr',
        level,
        storyCount: listItems.length,
        stories: listItems,
      }

      levelManifests.push({
        level,
        storyCount: listItems.length,
        wordCount: levelWordCount,
        indexPath: `/corpus/${indexRelPath}`,
      })
      languageStoryCount += listItems.length
    }

    manifestLanguages.push({
      code,
      name: catalog?.name ?? fallbackLanguageLabel,
      nativeName: catalog?.nativeName ?? fallbackLanguageLabel,
      monogram: catalog?.monogram ?? code.slice(0, 2).toUpperCase(),
      script: catalog?.script ?? 'Latin',
      dir: catalog?.dir ?? 'ltr',
      samplePhrase: catalog?.samplePhrase ?? '',
      accents: catalog ? [...catalog.accents] : [],
      storyCount: languageStoryCount,
      levels: levelManifests,
    })
  }

  const manifest: CorpusManifest = {
    version: CORPUS_SCHEMA_VERSION,
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    totalStories: options.stories.length,
    sources: [...sourceMap.values()],
    languages: manifestLanguages,
  }

  return {
    manifest,
    levelIndexes,
    stories,
  }
}
