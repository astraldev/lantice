<script setup lang="ts">
import { computed, watchEffect } from 'vue'

import { PAGE_COLORS } from '#shared/data/page-colors'
import { useOfflineStories } from '~/composables/corpus/useOfflineStories'
import { useAutoSync } from '~/composables/sync/useAutoSync'
import { useSettingsStore } from '~/stores/profile/settings'

const settings = useSettingsStore()
const colorMode = useColorMode()

const rootClass = computed(() => (settings.hasEffects ? '' : 'no-effects'))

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

// `system` also follows the setting of the device.
watchEffect(() =>
  updateAppConfig({ nanime: { reducedMotion: settings.hasEffects ? 'system' : 'always' } }),
)

useAutoSync()
useOfflineStories()
useHead(() => ({
  htmlAttrs: { class: rootClass.value },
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
  <DictionaryWordDialog />
  <SiteLoadingScreen />
</template>
