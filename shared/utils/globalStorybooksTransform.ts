import { SUPPORTED_LANGUAGES } from '../data/languages.ts'
import type { AlignedSentence, CefrLevel, Story } from '../types/corpus.ts'
import { tokenizeSentence } from './tokenizeSentence.ts'

/** Input payload for pairing one Global Storybooks translation with its English source. */
export interface GlobalStorybookPairOptions {
  /** Four-digit Global Storybooks identifier (for example `0001`). */
  storyNumber: string
  /** Target language code in the app catalog (`ja`, `no`, or `ar`). */
  language: string
  /** Source folder name inside `global-asp/global-asp` (`ja`, `nb`, or `ar`). */
  sourceDirCode: string
  /** Raw Markdown contents of the target-language translation file. */
  targetMarkdown: string
  /** Raw Markdown contents of the aligned English source file from `asp-source/en`. */
  englishMarkdown: string
}

const GLOBAL_STORYBOOKS_DATASET = 'Global Storybooks (African Storybook Project)'
const GLOBAL_STORYBOOKS_BASE_URL = 'https://github.com/global-asp/global-asp/tree/master'
const SENTENCES_PER_PARAGRAPH = 3
const WORDS_PER_READING_MINUTE = 130

const ALLOWED_GLOBAL_ASP_LICENSES: Record<string, string> = {
  'CC-BY': 'CC-BY-4.0',
  'CC-BY-4.0': 'CC-BY-4.0',
  'CC-BY-3.0': 'CC-BY-3.0',
  'CC-BY-NC': 'CC-BY-NC-4.0',
  'CC-BY-NC-4.0': 'CC-BY-NC-4.0',
  'CC-BY-NC-3.0': 'CC-BY-NC-3.0',
}

function splitMarkdownSections(markdown: string): string[] {
  return markdown
    .normalize('NFC')
    .replace(/\r\n/g, '\n')
    .split(/^##\s*$/m)
    .map((section) => section.trim())
    .filter(Boolean)
}

function cleanPageText(section: string): string {
  return section
    .replace(/\*+([^*]+)\*+/g, '$1')
    .replace(/\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractTitle(coverSection: string): string {
  const firstLine = coverSection.split('\n')[0] ?? ''
  return cleanPageText(firstLine.replace(/^#+\s*/, ''))
}

function extractLicense(metaSection: string, storyId: string): string {
  const match = /License:\s*\[([^\]]+)\]/i.exec(metaSection)
  const raw = match?.[1]?.trim().toUpperCase() ?? 'CC-BY'
  const normalized = ALLOWED_GLOBAL_ASP_LICENSES[raw]
  if (!normalized) {
    throw new Error(`Global Storybooks story "${storyId}" uses unsupported license "${raw}".`)
  }
  return normalized
}

function classifyCefrLevel(englishWordCount: number): CefrLevel {
  if (englishWordCount >= 400) return 'B2'
  if (englishWordCount >= 170) return 'B1'
  if (englishWordCount >= 60) return 'A2'
  return 'A1'
}

function createSlug(englishTitle: string): string {
  const slug = englishTitle
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'story'
}

/** Parse and align a Global Storybooks translation and English source into a playable story. */
export function parseGlobalStorybookPair(options: GlobalStorybookPairOptions): Story | null {
  const targetSections = splitMarkdownSections(options.targetMarkdown)
  const englishSections = splitMarkdownSections(options.englishMarkdown)

  if (targetSections.length < 3 || targetSections.length !== englishSections.length) {
    return null
  }

  const targetCover = targetSections[0]
  const englishCover = englishSections[0]
  const targetMeta = targetSections[targetSections.length - 1]
  if (!targetCover || !englishCover || !targetMeta) return null

  const title = extractTitle(targetCover)
  const sourceTitle = extractTitle(englishCover)
  if (!title || !sourceTitle) return null

  const targetPages = targetSections.slice(1, -1)
  const englishPages = englishSections.slice(1, -1)
  const languageCode = options.language.toLowerCase()
  const catalogEntry = SUPPORTED_LANGUAGES.find((entry) => entry.code === languageCode)
  const storyId = `${languageCode}-gasp-${options.storyNumber}-${createSlug(sourceTitle)}`
  const license = extractLicense(targetMeta, storyId)

  const sentences: AlignedSentence[] = []
  let targetWordCount = 0
  let englishWordCount = 0

  for (let i = 0; i < targetPages.length; i += 1) {
    const rawTarget = targetPages[i]
    const rawEnglish = englishPages[i]
    if (!rawTarget || !rawEnglish) continue

    const targetText = cleanPageText(rawTarget)
    const sourceText = cleanPageText(rawEnglish)
    if (!targetText || !sourceText) continue

    const tokens = tokenizeSentence({
      text: targetText,
      language: languageCode,
    })
    if (tokens.length === 0) continue

    targetWordCount += tokens.length
    englishWordCount += sourceText.split(/\s+/).filter(Boolean).length

    const sentenceIndex = sentences.length
    sentences.push({
      index: sentenceIndex,
      paragraphIndex: Math.floor(sentenceIndex / SENTENCES_PER_PARAGRAPH),
      sourceText,
      targetText,
      tokens,
    })
  }

  if (sentences.length === 0) return null

  const level = classifyCefrLevel(englishWordCount)
  const firstEnglishSentence = sentences[0]?.sourceText ?? ''
  const story: Story = {
    id: storyId,
    language: languageCode,
    languageLabel: catalogEntry?.name ?? languageCode.toUpperCase(),
    dir: catalogEntry?.dir ?? 'ltr',
    level,
    title,
    sourceTitle,
    summary: firstEnglishSentence,
    readingMinutes: Math.max(1, Math.round(englishWordCount / WORDS_PER_READING_MINUTE)),
    sentences,
    wordCount: targetWordCount,
    source: {
      dataset: GLOBAL_STORYBOOKS_DATASET,
      license,
      attributionUrl: `${GLOBAL_STORYBOOKS_BASE_URL}/${options.sourceDirCode}`,
    },
  }

  if (catalogEntry && catalogEntry.accents.length > 0) {
    story.accents = [...catalogEntry.accents]
  }

  return story
}
