<script setup lang="ts">
import { useElementHover } from '@vueuse/core'
import { useTemplateRef } from 'vue'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'

import type { DitherShape } from '~/components/ui/Dither.vue'

/** Every language has its own pattern, so cards can be told apart at a glance. */
const PATTERNS: Record<string, DitherShape> = {
  fr: 'wave',
  ja: 'ripple',
  no: 'simplex',
  es: 'sun',
  de: 'dots',
  ar: 'swirl',
}

export interface CardFaceProps {
  /** Language to present. */
  language: LanguageCatalogEntry
}

defineProps<CardFaceProps>()

const isHovered = useElementHover(useTemplateRef<HTMLElement>('face'))
</script>

<template>
  <span ref="face" class="flex size-full flex-col text-left">
    <UiDither
      :shape="PATTERNS[language.code] ?? 'wave'"
      :is-moving="isHovered"
      class="h-24 w-full bg-(--accent-primary-soft) text-(--accent-primary) opacity-80 sm:h-32"
    />
    <span class="flex flex-col px-4 pb-4 sm:px-5 sm:pb-5">
      <span
        class="relative -mt-8 mb-3 flex size-16 items-center justify-center rounded-2xl border border-(--border-subtle) bg-(--surface-elevated) text-2xl font-semibold"
        :lang="language.code"
        aria-hidden="true"
        >{{ language.monogram }}</span
      >
      <bdi class="text-xl font-semibold tracking-tight" :lang="language.code">
        {{ language.nativeName }}
      </bdi>
      <span class="text-(--ink-secondary)">{{ language.name }}</span>
      <slot />
    </span>
  </span>
</template>
