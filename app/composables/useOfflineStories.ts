import { computed, onMounted, shallowRef, watch } from 'vue'

import { formatLevelPath } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'
import { saveLevel } from '~/utils/story-cache'

/** Keep the stories of the chosen level on this device, so they open without a connection. */
export function useOfflineStories() {
  const courseStore = useCourseStore()
  const isWorkerReady = shallowRef(false)
  const levelPath = computed(() => formatLevelPath(courseStore.course))

  onMounted(async () => {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.ready
      isWorkerReady.value = true
    }
  })

  watch([isWorkerReady, levelPath], async () => {
    if (isWorkerReady.value) {
      // A lost connection leaves the rest for the next visit.
      await saveLevel(levelPath.value).catch(() => {})
    }
  })
}
