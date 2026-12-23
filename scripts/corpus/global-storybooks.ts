import type { CefrLevel, Story } from '../../shared/types/corpus.ts'
import { buildStory } from './build-story.ts'

export interface GlobalStorybookPairOptions {
  /** Four-digit story number, such as `0001`. */
  storyNumber: string
  /** ISO 639-1 language code. */
  language: string
  /** Folder of the language in the source repository. */
  folder: string
  /** Markdown file in the target language. */
  targetMarkdown: string
  /** Markdown file in English. */
  englishMarkdown: string
}

/** Collection name shown in credits. */
export const STORYBOOKS_DATASET = 'Global Storybooks (African Storybook Project)'
/** Repository that holds the translations. */
export const STORYBOOKS_URL = 'https://github.com/global-asp/global-asp'

const LICENSE_PATTERN = /^CC-BY(?:-NC)?(?:-[34]\.0)?$/

/** Pair a Global Storybooks translation with its English original, page by page. */
export function parseGlobalStorybookPair(options: GlobalStorybookPairOptions): Story | null {
  const { storyNumber, language, folder } = options
  const target = splitSections(options.targetMarkdown)
  const english = splitSections(options.englishMarkdown)
  if (target.length < 3 || target.length !== english.length) {
    return null
  }

  const title = readTitle(target[0])
  const sourceTitle = readTitle(english[0])
  if (!title || !sourceTitle) {
    return null
  }

  const id = `${language}-gasp-${storyNumber}-${createSlug(sourceTitle)}`
  const pairs = target
    .slice(1, -1)
    .map((page, index) => ({
      targetText: cleanPage(page),
      sourceText: cleanPage(english[index + 1] ?? ''),
    }))
    .filter((pair) => pair.targetText && pair.sourceText)
  const story = buildStory({
    id,
    language,
    level: 'A1',
    title,
    sourceTitle,
    summary: '',
    source: {
      dataset: STORYBOOKS_DATASET,
      license: readLicense(target.at(-1) ?? '', id),
      attributionUrl: `${STORYBOOKS_URL}/tree/master/${folder}`,
    },
    pairs,
  })
  if (!story) {
    return null
  }

  const englishText = story.sentences.map((sentence) => sentence.sourceText).join(' ')
  return {
    ...story,
    level: classifyLevel(englishText.split(/\s+/).length),
    summary: story.sentences[0]?.sourceText ?? '',
  }
}

function splitSections(markdown: string): string[] {
  return markdown
    .normalize('NFC')
    .replaceAll('\r\n', '\n')
    .split(/^##\s*$/m)
    .map((section) => section.trim())
    .filter(Boolean)
}

function cleanPage(section: string): string {
  return section.replaceAll('*', '').replace(/\s+/g, ' ').trim()
}

function readTitle(cover = ''): string {
  return cleanPage((cover.split('\n')[0] ?? '').replace(/^#+\s*/, ''))
}

function readLicense(details: string, storyId: string): string {
  const raw = /License:\s*\[([^\]]+)\]/i.exec(details)?.[1]?.trim().toUpperCase() ?? 'CC-BY'
  if (!LICENSE_PATTERN.test(raw)) {
    throw new Error(`Global Storybooks story "${storyId}" uses unsupported license "${raw}".`)
  }
  return raw.endsWith('.0') ? raw : `${raw}-4.0`
}

function classifyLevel(englishWordCount: number): CefrLevel {
  if (englishWordCount >= 400) {
    return 'B2'
  }
  if (englishWordCount >= 170) {
    return 'B1'
  }
  if (englishWordCount >= 60) {
    return 'A2'
  }
  return 'A1'
}

function createSlug(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'story'
}
