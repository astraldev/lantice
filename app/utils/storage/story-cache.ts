import type { StoryListItem } from '#shared/types/corpus'

/** Name of the browser cache with stories for offline use. */
export const STORY_CACHE = 'stories'

/** Download a file that is not on this device yet. Returns whether it was missing. */
export async function saveFile(path: string): Promise<boolean> {
  const cache = await caches.open(STORY_CACHE)
  if (await cache.match(path)) {
    return false
  }
  await cache.add(path)
  return true
}

/**
 * Download the stories of a level that are not saved on this device yet. Saved ones are
 * skipped, because the service worker updates a story each time it is opened. `onSaved` runs
 * after each new story.
 */
export async function saveLevel(levelPath: string, onSaved?: () => void): Promise<void> {
  const cache = await caches.open(STORY_CACHE)
  const listPath = `${levelPath}/index.json`

  // `reload` makes the service worker skip its saved copy, so new stories are found.
  await cache.add(new Request(listPath, { cache: 'reload' }))
  const list = await cache.match(listPath)
  const stories: StoryListItem[] = (await list?.json()) ?? []

  for (const { id } of stories) {
    if (await saveFile(`${levelPath}/${id}.json`)) {
      onSaved?.()
    }
  }
}

/** Count the stories of a level that open offline. */
export async function countSavedStories(levelPath: string): Promise<number> {
  const cache = await caches.open(STORY_CACHE)
  const list = await cache.match(`${levelPath}/index.json`)
  const stories: StoryListItem[] = (await list?.json()) ?? []
  const saved = await Promise.all(
    stories.map(({ id }) => cache.match(`${levelPath}/${id}.json`)),
  )
  return saved.filter(Boolean).length
}

/** Delete the saved files whose path starts with `folder`, except those in `keptFolder`. */
export async function removeFiles(folder: string, keptFolder: string): Promise<void> {
  const cache = await caches.open(STORY_CACHE)
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith(folder) && !pathname.startsWith(keptFolder)) {
      await cache.delete(request)
    }
  }
}
