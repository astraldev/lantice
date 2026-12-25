import type { StoryListItem } from '#shared/types/corpus'

/** Name of the browser cache with stories for offline use. */
export const STORY_CACHE = 'stories'

/**
 * Download the stories of a level that are not saved on this device yet. Saved ones are
 * skipped, because the service worker updates a story each time it is opened.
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
