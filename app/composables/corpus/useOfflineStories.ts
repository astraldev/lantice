import { computed, onMounted, shallowRef, watch } from 'vue'

import { formatLevelPath } from '~/composables/corpus/useCorpusLevel'
import { useSettingsStore } from '~/stores/profile/settings'
import { saveLevel } from '~/utils/storage/story-cache'

/** Save the stories of the chosen level on this device, so they open offline. */
export function useOfflineStories() {
  const settings = useSettingsStore()
  const isWorkerReady = shallowRef(false)
  const levelPath = computed(() => formatLevelPath(settings.course))

  onMounted(async () => {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.ready
      isWorkerReady.value = true
    }
  })

  watch([isWorkerReady, levelPath], async () => {
    if (isWorkerReady.value) {
      // When the connection drops, the next visit downloads the missing stories.
      await saveLevel(levelPath.value).catch(() => {})
    }
  })
}
