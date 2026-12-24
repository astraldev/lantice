<script setup lang="ts">
import type { LanguageCatalogEntry } from '~~/shared/data/languages'

export interface LanguageCardFaceProps {
  /** Language to present. */
  language: LanguageCatalogEntry
  /** Draw the dithered edge that marks the chosen card. @default false */
  isActive?: boolean
}

withDefaults(defineProps<LanguageCardFaceProps>(), { isActive: false })
</script>

<template>
  <span class="relative flex w-full items-center gap-4 px-5 py-7 text-left">
    <span
      class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-(--surface-page) text-lg font-semibold"
      :lang="language.code"
      aria-hidden="true"
      >{{ language.monogram }}</span
    >
    <span class="flex min-w-0 flex-col">
      <bdi class="text-lg font-semibold" :lang="language.code">{{ language.nativeName }}</bdi>
      <span class="text-(--ink-secondary)">{{ language.name }}</span>
      <slot />
    </span>
    <UiDither
      v-if="isActive"
      shape="wave"
      class="absolute inset-y-0 right-0 w-1/4 animate-appear mask-l-from-10%"
    />
  </span>
</template>
