import { registerRoute } from '@vite-pwa/workbox-swkit/routing'
import * as v from 'valibot'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import type { StoryCache } from '~/service-worker/story-cache'

const Level = v.picklist(CEFR_LEVELS.map((entry) => entry.code))
const SaveParams = v.tuple([v.string(), Level])
const RemoveParams = v.tuple([v.string(), v.optional(Level)])

/**
 * Requests about the data saved on this device. Each kind of data has its own path, and every
 * answer says what is saved now.
 */
export function registerOfflineRoutes(storyCache: StoryCache) {
  async function answerWithSavedStories(): Promise<Response> {
    // Safari 16 does not have `Response.json`.
    return new Response(JSON.stringify(await storyCache.countStories()), {
      headers: { 'content-type': 'application/json' },
    })
  }

  registerRoute(/\/offline\/stories$/, answerWithSavedStories, 'GET')

  registerRoute(
    /\/offline\/stories\/(\w+)\/(\w+)$/,
    async ({ params }) => {
      const [language, level] = v.parse(SaveParams, params)
      await storyCache.saveLevel({ language, level })
      return answerWithSavedStories()
    },
    'PUT',
  )

  registerRoute(
    /\/offline\/stories\/(\w+)(?:\?keep=(\w+))?$/,
    async ({ params }) => {
      const [language, keptLevel] = v.parse(RemoveParams, params)
      await storyCache.removeLanguage(language, keptLevel)
      return answerWithSavedStories()
    },
    'DELETE',
  )
}
