import { deburr, kebabCase, sum } from 'es-toolkit'

import { buildStory } from '#scripts/corpus/stories/build-story.ts'
import type { CefrLevel, Story } from '#shared/types/corpus.ts'

/** One language version of a book. */
export interface Storybook {
  title: string
  /** Text of each page, without the cover and the credits. */
  pages: string[]
  /** License as the credits write it, such as `CC-BY-NC`. */
  license: string
}

interface GlobalStorybookPairOptions {
  /** Collection name shown in credits. */
  dataset: string
  /** Start of the id, after the language. It names who translated the book. */
  idPrefix: string
  /** Four-digit story number, such as `0001`. */
  storyNumber: string
  /** ISO 639-1 language code. */
  language: string
  /** Page that lists the books. */
  folderUrl: string
  target: Storybook
  english: Storybook
}

const LICENSE_PATTERN = /^CC-BY(?:-NC)?(?:-[34]\.0)?$/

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

/**
 * Move a final `!` that was typed in front of the text to its end, as some Arabic pages have
 * it.
 */
function moveLeadingMark(text: string): string {
  return text.replace(/^(!+)\s*(.+)$/, '$2$1')
}

function readTitle(cover = ''): string {
  return moveLeadingMark(cleanPage((cover.split('\n')[0] ?? '').replace(/^#+\s*/, '')))
}

/** Read a book. Its first section is the cover and its last one the credits. */
export function parseStorybook(markdown: string): Storybook {
  const [cover, ...sections] = splitSections(markdown)
  const details = sections.pop() ?? ''
  return {
    title: readTitle(cover),
    pages: sections.map((section) => moveLeadingMark(cleanPage(section))),
    license: /License:\s*\[([^\]]+)\]/i.exec(details)?.[1]?.trim().toUpperCase() ?? 'CC-BY',
  }
}

function formatLicense(raw: string, storyId: string): string {
  if (!LICENSE_PATTERN.test(raw)) {
    throw new Error(`Global Storybooks story "${storyId}" uses unsupported license "${raw}".`)
  }
  return raw.endsWith('.0') ? raw : `${raw}-4.0`
}

function classifyLevel(englishPages: string[]): CefrLevel {
  const pageLengths = englishPages.map((page) => page.split(/\s+/).length)
  const englishWordCount = sum(pageLengths)
  if (englishWordCount >= 400) {
    return 'B2'
  }
  if (englishWordCount >= 170) {
    return 'B1'
  }
  if (englishWordCount >= 60) {
    return 'A2'
  }
  if (Math.max(...pageLengths) <= 8) {
    return 'A0'
  }
  return 'A1'
}

/** Pair a translation of a book with its English original, page by page. */
export function parseGlobalStorybookPair(options: GlobalStorybookPairOptions): Story | null {
  const { idPrefix, storyNumber, language, folderUrl, target, english } = options
  if (target.pages.length === 0 || target.pages.length !== english.pages.length) {
    return null
  }
  if (!target.title || !english.title) {
    return null
  }

  const id = `${language}-${idPrefix}-${storyNumber}-${kebabCase(deburr(english.title)) || 'story'}`
  const pairs = target.pages
    .map((targetText, index) => ({ targetText, sourceText: english.pages[index] ?? '' }))
    .filter((pair) => pair.targetText && pair.sourceText)
  const story = buildStory({
    id,
    language,
    level: 'A1',
    title: target.title,
    sourceTitle: english.title,
    summary: '',
    source: {
      dataset: options.dataset,
      license: formatLicense(target.license, id),
      attributionUrl: folderUrl,
    },
    pairs,
  })
  if (!story) {
    return null
  }

  return {
    ...story,
    level: classifyLevel(story.sentences.map((sentence) => sentence.sourceText)),
    summary: story.sentences[0]?.sourceText ?? '',
  }
}
