<script setup lang="ts">
import { computed } from 'vue'

import { useAutoSync } from '~/composables/useAutoSync'
import { useEffectsStore } from '~/stores/profile/effects'

const effects = useEffectsStore()
const rootClass = computed(() => (effects.isEnabled ? '' : 'no-effects'))

useAutoSync()
useHead({ htmlAttrs: { class: rootClass } })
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
