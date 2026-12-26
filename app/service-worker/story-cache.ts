import { difference } from 'es-toolkit'

import type { CefrLevel, CorpusLevel, StoryListItem } from '#shared/types/corpus'
import { formatLevelPath, formatWordsPath } from '#shared/utils/corpus-paths'

interface SavedLanguage {
  /** Stories that open without a connection. */
  savedCount: number
}

/** What is saved on this device, by language code. A language without stories is left out. */
export type SavedStories = Partial<Record<string, SavedLanguage>>

/** The stories and word lists in one browser cache. */
export class StoryCache {
  readonly name: string

  constructor(name: string) {
    this.name = name
  }

  async countStories(): Promise<SavedStories> {
    const cache = await this.open()
    const savedPaths = await this.listPaths(cache)
    const savedStories: SavedStories = {}

    for (const listPath of savedPaths.filter((path) => path.endsWith('/index.json'))) {
      for (const story of await this.readStoryList(cache, listPath)) {
        if (savedPaths.includes(this.formatStoryPath(story))) {
          const savedCount = savedStories[story.language]?.savedCount ?? 0
          savedStories[story.language] = { savedCount: savedCount + 1 }
        }
      }
    }
    return savedStories
  }

  /** Save what is missing of a level and the word list of its language. A failed file is left out. */
  async saveLevel(corpusLevel: CorpusLevel): Promise<void> {
    const cache = await this.open()
    const listPath = `${formatLevelPath(corpusLevel)}/index.json`
    await cache.add(listPath)

    const stories = await this.readStoryList(cache, listPath)
    const paths = [
      ...stories.map((story) => this.formatStoryPath(story)),
      formatWordsPath(corpusLevel.language),
    ]
    const missingPaths = difference(paths, await this.listPaths(cache))
    await Promise.allSettled(missingPaths.map((path) => cache.add(path)))
  }

  /** Remove the stories of a language. `keptLevel` stays, with the word list that it needs. */
  async removeLanguage(language: string, keptLevel?: CefrLevel): Promise<void> {
    const cache = await this.open()
    const savedPaths = await this.listPaths(cache)
    const keptPaths = keptLevel
      ? [`${formatLevelPath({ language, level: keptLevel })}/`, formatWordsPath(language)]
      : []
    const removedPaths = savedPaths.filter(
      (path) =>
        path.startsWith(`/corpus/${language}/`) &&
        !keptPaths.some((keptPath) => path.startsWith(keptPath)),
    )
    await Promise.all(removedPaths.map((path) => cache.delete(path)))
  }

  private open(): Promise<Cache> {
    return caches.open(this.name)
  }

  private async listPaths(cache: Cache): Promise<string[]> {
    const requests = await cache.keys()
    return requests.map((request) => new URL(request.url).pathname)
  }

  private async readStoryList(cache: Cache, listPath: string): Promise<StoryListItem[]> {
    const response = await cache.match(listPath)
    return response ? response.json() : []
  }

  private formatStoryPath(story: StoryListItem): string {
    return `${formatLevelPath(story)}/${story.id}.json`
  }
}
