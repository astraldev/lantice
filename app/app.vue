<script setup lang="ts">
import { computed } from 'vue'

import { useAutoSync } from '~/composables/useAutoSync'
import { useOfflineStories } from '~/composables/useOfflineStories'
import { useEffectsStore } from '~/stores/profile/effects'

const LIGHT_PAGE = '#ffffff'
const DARK_PAGE = '#0a0d0d'

const effects = useEffectsStore()
const colorMode = useColorMode()

const rootClass = computed(() => (effects.isEnabled ? '' : 'no-effects'))

const themeColor = computed(() => (colorMode.value === 'dark' ? DARK_PAGE : LIGHT_PAGE))

useAutoSync()
useOfflineStories()
useHead({
  htmlAttrs: { class: rootClass },
  meta: [{ name: 'theme-color', content: themeColor }],
})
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
