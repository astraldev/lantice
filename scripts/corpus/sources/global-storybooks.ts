import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { downloadTemplate } from 'giget'

import type { CefrLevel, Story } from '../../../shared/types/corpus.ts'
import { buildStory } from '../build-story.ts'
import type { CorpusSource, SourceSettings } from '../corpus-source.ts'

interface GlobalStorybookPairOptions {
  /** Collection name shown in credits. */
  dataset: string
  /** Four-digit story number, such as `0001`. */
  storyNumber: string
  /** ISO 639-1 language code. */
  language: string
  /** Page that lists the translations. */
  folderUrl: string
  /** Markdown file in the target language. */
  targetMarkdown: string
  /** Markdown file in English. */
  englishMarkdown: string
}

interface LoadTranslationOptions {
  /** Folder that holds the downloaded repositories. */
  root: string
  /** Where the books of one language are. */
  translation: SourceSettings['globalStorybooks']['translations'][number]
  /** English Markdown by story number. */
  englishBooks: Map<string, string>
}

/** Longest page of a starter story, in English words. */
const STARTER_PAGE_WORDS = 8
const LICENSE_PATTERN = /^CC-BY(?:-NC)?(?:-[34]\.0)?$/

/** Picture books that come as one Markdown file for each language, in several repositories. */
export class GlobalStorybooks implements CorpusSource {
  readonly settings: SourceSettings['globalStorybooks']

  constructor(settings: SourceSettings['globalStorybooks']) {
    this.settings = settings
  }

  async load(): Promise<Story[]> {
    const root = await mkdtemp(join(tmpdir(), 'lantice-'))
    try {
      await this.download(root)
      const { english, translations } = this.settings
      const englishBooks = await readBooks(join(root, english.repository, english.folder))
      const stories: Story[] = []
      for (const translation of translations) {
        stories.push(...(await this.loadTranslation({ root, translation, englishBooks })))
      }
      return stories
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  }

  private async download(root: string): Promise<void> {
    const { owner, english, translations } = this.settings
    const repositories = new Set([english, ...translations].map((entry) => entry.repository))
    await Promise.all(
      [...repositories].map((name) =>
        downloadTemplate(`github:${owner}/${name}#master`, { dir: join(root, name) }),
      ),
    )
  }

  private async loadTranslation(options: LoadTranslationOptions): Promise<Story[]> {
    const { root, translation, englishBooks } = options
    const { language, repository, folder, levels } = translation
    const stories: Story[] = []
    for (const [storyNumber, targetMarkdown] of await readBooks(
      join(root, repository, folder),
    )) {
      const englishMarkdown = englishBooks.get(storyNumber)
      if (!englishMarkdown) {
        continue
      }
      const story = parseGlobalStorybookPair({
        dataset: this.settings.dataset,
        storyNumber,
        language,
        folderUrl: `https://github.com/${this.settings.owner}/${repository}/tree/master/${folder}`,
        targetMarkdown,
        englishMarkdown,
      })
      if (story && (!levels || levels.includes(story.level))) {
        stories.push(story)
      }
    }
    return stories
  }
}

/** Markdown of each book by its number. A few have two translations, and the first one is kept. */
async function readBooks(folder: string): Promise<Map<string, string>> {
  const books = new Map<string, string>()
  const names = (await readdir(folder)).filter((name) => /^\d{4}_.*\.md$/.test(name))
  for (const name of names.toSorted()) {
    const storyNumber = name.slice(0, 4)
    if (!books.has(storyNumber)) {
      books.set(storyNumber, await readFile(join(folder, name), 'utf8'))
    }
  }
  return books
}

/** Pair a Global Storybooks translation with its English original, page by page. */
export function parseGlobalStorybookPair(options: GlobalStorybookPairOptions): Story | null {
  const { storyNumber, language, folderUrl } = options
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
      targetText: moveLeadingMark(cleanPage(page)),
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
      dataset: options.dataset,
      license: readLicense(target.at(-1) ?? '', id),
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

/** Move a final `!` that was typed in front of the text to its end, as some Arabic pages have it. */
function moveLeadingMark(text: string): string {
  return text.replace(/^(!+)\s*(.+)$/, '$2$1')
}

function readTitle(cover = ''): string {
  return moveLeadingMark(cleanPage((cover.split('\n')[0] ?? '').replace(/^#+\s*/, '')))
}

function readLicense(details: string, storyId: string): string {
  const raw = /License:\s*\[([^\]]+)\]/i.exec(details)?.[1]?.trim().toUpperCase() ?? 'CC-BY'
  if (!LICENSE_PATTERN.test(raw)) {
    throw new Error(`Global Storybooks story "${storyId}" uses unsupported license "${raw}".`)
  }
  return raw.endsWith('.0') ? raw : `${raw}-4.0`
}

function classifyLevel(englishPages: string[]): CefrLevel {
  const pageLengths = englishPages.map((page) => page.split(/\s+/).length)
  const englishWordCount = pageLengths.reduce((sum, length) => sum + length, 0)
  if (englishWordCount >= 400) {
    return 'B2'
  }
  if (englishWordCount >= 170) {
    return 'B1'
  }
  if (englishWordCount >= 60) {
    return 'A2'
  }
  if (Math.max(...pageLengths) <= STARTER_PAGE_WORDS) {
    return 'A0'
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
