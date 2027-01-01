<script setup lang="ts">
import { whenever } from '@vueuse/core'
import { computed, watchEffect } from 'vue'

import { PAGE_COLORS } from '#shared/data/page-colors'
import { formatLevelPath } from '#shared/utils/corpus-paths'
import { useOfflineStories } from '~/composables/corpus/useOfflineStories'
import { useLoadingScreen } from '~/composables/page/useLoadingScreen'
import { useAutoSync } from '~/composables/sync/useAutoSync'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useWordsStore } from '~/practice/stores/records/words'
import { useWaitingWords } from '~/practice/useWaitingWords'
import { useSettingsStore } from '~/stores/profile/settings'

const settings = useSettingsStore()
const historyStore = usePracticeHistoryStore()
const wordsStore = useWordsStore()
const { saveLevel } = useOfflineStories()
const colorMode = useColorMode()

const rootClass = computed(() => (settings.hasEffects ? '' : 'no-effects'))
/** A script sets the saved color before the first paint, and this leaves it alone until it is read. */
const pageAccent = computed(() => (settings.isCourseReady ? settings.accent : undefined))

/**
 * The build does not know the theme, so the page sends both colors until the person picks a
 * theme.
 */
const themeColors = computed(() =>
  ['light', 'dark'].map((scheme) => {
    const shown = colorMode.preference === 'system' ? scheme : colorMode.value
    return {
      name: 'theme-color',
      media: `(prefers-color-scheme: ${scheme})`,
      content: shown === 'dark' ? PAGE_COLORS.dark : PAGE_COLORS.light,
    }
  }),
)

const isSavedDataReady = computed(
  () => settings.isCourseReady && historyStore.isReady && wordsStore.isReady,
)

const levelPathToSave = computed(
  () =>
    settings.isCourseReady && 'serviceWorker' in navigator && formatLevelPath(settings.course),
)

// `system` also follows the setting of the device.
watchEffect(() =>
  updateAppConfig({ nanime: { reducedMotion: settings.hasEffects ? 'system' : 'always' } }),
)

// Saves the chosen level for offline use. When the connection drops, the next visit saves the rest.
whenever(levelPathToSave, () => saveLevel(settings.course).catch(() => {}))

useAutoSync()
useWaitingWords()
useLoadingScreen(isSavedDataReady)
useHead(() => ({
  htmlAttrs: { class: rootClass.value, 'data-accent': pageAccent.value },
  meta: themeColors.value,
}))
</script>

<template>
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-2xl focus:bg-(--accent-fill) focus:px-5 focus:py-3 focus:font-medium focus:text-(--accent-ink)"
  >
    Skip to content
  </a>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <DictionaryWordPanel />
  <SiteLoadingScreen />
</template>
