import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { downloadTemplate } from 'giget'
import * as v from 'valibot'

import type { CorpusSource } from '#scripts/corpus/corpus-source.ts'
import { collectionEntries } from '#scripts/corpus/corpus-source.ts'
import { requiredText } from '#scripts/corpus/field-schemas.ts'
import { CEFR_LEVELS } from '#shared/data/cefr-levels.ts'
import { SUPPORTED_LANGUAGES } from '#shared/data/languages.ts'
import type { Story } from '#shared/types/corpus.ts'

import { readOwnTranslations } from './own-translations.ts'
import type { Storybook } from './storybook-pair.ts'
import { parseGlobalStorybookPair, parseStorybook } from './storybook-pair.ts'

const folderEntries = { repository: requiredText, folder: requiredText }

const settingsSchema = v.strictObject({
  ...collectionEntries,
  /** GitHub account that owns the repositories. */
  owner: requiredText,
  english: v.strictObject(folderEntries),
  translations: v.array(
    v.strictObject({
      ...folderEntries,
      language: v.picklist(SUPPORTED_LANGUAGES.map((entry) => entry.code)),
      /** Levels to keep, when another source covers the rest. */
      levels: v.optional(v.array(v.picklist(CEFR_LEVELS.map((entry) => entry.code)))),
    }),
  ),
})

type Settings = v.InferOutput<typeof settingsSchema>

interface LoadTranslationOptions {
  /** Folder that holds the downloaded repositories. */
  root: string
  /** Where the books of one language are. */
  translation: Settings['translations'][number]
  /** English books by story number. */
  englishBooks: Map<string, Storybook>
}

/**
 * Books of a folder by their number. A few have two translations, and the first one is kept.
 */
async function readBooks(folder: string): Promise<Map<string, Storybook>> {
  const books = new Map<string, Storybook>()
  const names = (await readdir(folder)).filter((name) => /^\d{4}_.*\.md$/.test(name))
  for (const name of names.toSorted()) {
    const storyNumber = name.slice(0, 4)
    if (!books.has(storyNumber)) {
      books.set(storyNumber, parseStorybook(await readFile(join(folder, name), 'utf8')))
    }
  }
  return books
}

/** Picture books that come as one Markdown file for each language, in several repositories. */
export class GlobalStorybooks implements CorpusSource {
  readonly settings: Settings

  constructor(settings: unknown) {
    this.settings = v.parse(settingsSchema, settings)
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
      return [...stories, ...(await this.loadOwnTranslations(englishBooks))]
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
    for (const [storyNumber, target] of await readBooks(join(root, repository, folder))) {
      const english = englishBooks.get(storyNumber)
      if (!english) {
        continue
      }
      const story = parseGlobalStorybookPair({
        dataset: this.settings.dataset,
        idPrefix: 'gasp',
        storyNumber,
        language,
        folderUrl: this.createFolderUrl(translation),
        target,
        english,
      })
      if (story && (!levels || levels.includes(story.level))) {
        stories.push(story)
      }
    }
    return stories
  }

  /** Pair the books we translated with the English ones. */
  private async loadOwnTranslations(englishBooks: Map<string, Storybook>): Promise<Story[]> {
    const stories: Story[] = []
    for (const { code: language } of SUPPORTED_LANGUAGES) {
      for (const [storyNumber, book] of Object.entries(await readOwnTranslations(language))) {
        const english = englishBooks.get(storyNumber)
        const story =
          english &&
          parseGlobalStorybookPair({
            dataset: `${this.settings.dataset}, translated by AI for Lantice`,
            idPrefix: 'book',
            storyNumber,
            language,
            folderUrl: this.createFolderUrl(this.settings.english),
            target: { ...book, license: english.license },
            english,
          })
        if (!story) {
          throw new Error(
            `Book ${storyNumber} in "${language}" does not match the English pages.`,
          )
        }
        stories.push(story)
      }
    }
    return stories
  }

  private createFolderUrl(place: Settings['english']): string {
    const { repository, folder } = place
    return `https://github.com/${this.settings.owner}/${repository}/tree/master/${folder}`
  }
}
