import { createGlobalState } from '@vueuse/core'
import { shallowRef } from 'vue'

import type { CorpusLanguage, CorpusLevel } from '#shared/types/corpus'
import type { SavedStories } from '~/service-worker/story-cache'
import { useSettingsStore } from '~/stores/profile/settings'

interface SavedStoriesRequest {
  method: 'GET' | 'PUT' | 'DELETE'
  query?: { keep?: string }
}

const useSavedState = createGlobalState(() => {
  /** Undefined until the service worker has answered. */
  const savedStories = shallowRef<SavedStories>()
  const savingLanguageCodes = shallowRef<string[]>([])
  return { savedStories, savingLanguageCodes }
})

/** Wait until the service worker answers this page. Before that, a request goes to the server. */
async function waitForWorker(): Promise<void> {
  const { serviceWorker } = navigator
  if (!serviceWorker.controller) {
    await new Promise((resolve) => {
      serviceWorker.addEventListener('controllerchange', resolve, { once: true })
    })
  }
}

/** The stories saved on this device. A download goes on when the person opens another page. */
export function useOfflineStories() {
  const settings = useSettingsStore()
  const { savedStories, savingLanguageCodes } = useSavedState()

  /** Every answer holds what is saved now, also after a change. */
  async function requestSavedStories(path: string, request: SavedStoriesRequest) {
    await waitForWorker()
    savedStories.value = await $fetch<SavedStories>(`/offline/stories${path}`, request)
  }

  async function loadSavedStories() {
    await requestSavedStories('', { method: 'GET' })
  }

  async function saveLevel(corpusLevel: CorpusLevel) {
    const { language, level } = corpusLevel
    await requestSavedStories(`/${language}/${level}`, { method: 'PUT' })
  }

  /** Save every level. When the connection drops, the saved stories stay. */
  async function saveLanguage(language: CorpusLanguage) {
    savingLanguageCodes.value = [...savingLanguageCodes.value, language.code]
    try {
      for (const { level } of language.levels) {
        await saveLevel({ language: language.code, level })
      }
    } catch {
      // The person sees how many stories were saved, and can download the rest.
    }
    savingLanguageCodes.value = savingLanguageCodes.value.filter(
      (code) => code !== language.code,
    )
  }

  /** Remove the stories of a language, except the level the person practices. */
  async function removeLanguage(code: string) {
    const { language, level } = settings.course
    const keep = code === language ? level : undefined
    await requestSavedStories(`/${code}`, { method: 'DELETE', query: { keep } })
  }

  return {
    savedStories,
    savingLanguageCodes,
    loadSavedStories,
    saveLevel,
    saveLanguage,
    removeLanguage,
  }
}
