<script setup lang="ts">
import { computed } from 'vue'
import { PAGE_COLORS } from '~~/shared/data/page-colors'

import { useAutoSync } from '~/composables/useAutoSync'
import { useOfflineStories } from '~/composables/useOfflineStories'
import { useEffectsStore } from '~/stores/profile/effects'

const effects = useEffectsStore()
const colorMode = useColorMode()

const rootClass = computed(() => (effects.isEnabled ? '' : 'no-effects'))

/** Pages are built without knowing the theme, so the browser picks one until a person switches it. */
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
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <DictionaryWordDialog />
  <SiteLoadingScreen />
</template>
