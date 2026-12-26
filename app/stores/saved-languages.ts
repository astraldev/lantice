import { sum } from 'es-toolkit'
import { defineStore } from 'pinia'
import { reactive } from 'vue'

import type { CorpusLanguage } from '#shared/types/corpus'
import { formatLevelPath } from '~/composables/corpus/useCorpusLevel'
import { useSettingsStore } from '~/stores/profile/settings'
import {
  countSavedStories,
  removeFiles,
  saveFile,
  saveLevel,
} from '~/utils/storage/story-cache'

function listLevelPaths({ code, levels }: CorpusLanguage) {
  return levels.map(({ level }) => formatLevelPath({ language: code, level }))
}

/** Languages saved on this device. A download goes on when the person opens another page. */
export const useSavedLanguagesStore = defineStore('saved-languages', () => {
  const settings = useSettingsStore()

  /** Saved stories by language code. */
  const savedCounts = reactive<Record<string, number>>({})
  const savingCodes = reactive(new Set<string>())

  /** Count the saved stories again. A running download keeps its own count. */
  async function count(language: CorpusLanguage) {
    if (savingCodes.has(language.code)) {
      return
    }
    savedCounts[language.code] = sum(
      await Promise.all(listLevelPaths(language).map(countSavedStories)),
    )
  }

  /** Download what is missing. When the connection drops, what was saved stays. */
  async function save(language: CorpusLanguage) {
    const { code } = language
    savingCodes.add(code)
    try {
      await saveFile(`/corpus/${code}/words.json`)
      for (const path of listLevelPaths(language)) {
        await saveLevel(path, () => {
          savedCounts[code] = (savedCounts[code] ?? 0) + 1
        })
      }
    } catch {
      // The row shows how many stories were saved, and its button downloads the rest.
    } finally {
      savingCodes.delete(code)
      await count(language)
    }
  }

  /** Delete the stories, except those of the chosen level, which the app always keeps. */
  async function remove(language: CorpusLanguage) {
    await removeFiles(`/corpus/${language.code}/`, `${formatLevelPath(settings.course)}/`)
    await count(language)
  }

  return { savedCounts, savingCodes, count, save, remove }
})
