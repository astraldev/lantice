import type { StoryListItem } from '~~/shared/types/corpus'

/** Where the browser keeps stories for use without a connection. */
export const STORY_CACHE = 'stories'

/**
 * Save every story of a level that is not on this device yet. What is there already is left
 * alone, because the service worker refreshes it whenever it is opened.
 */
export async function saveLevel(levelPath: string): Promise<void> {
  const cache = await caches.open(STORY_CACHE)

  async function readOrAdd(path: string) {
    if (!(await cache.match(path))) {
      await cache.add(path)
    }
    return cache.match(path)
  }

  const list = await readOrAdd(`${levelPath}/index.json`)
  const stories: StoryListItem[] = (await list?.json()) ?? []

  for (const { id } of stories) {
    await readOrAdd(`${levelPath}/${id}.json`)
  }
}
