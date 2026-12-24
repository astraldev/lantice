<script setup lang="ts">
import { computed } from 'vue'

import type { IllustrationProps } from '~/components/ui/Illustration.vue'
import type { Stat } from '~/components/ui/StatList.vue'
import { createShareThemeStyle } from '~/utils/share-themes'
import type { ShareTheme } from '~/utils/share-themes'

export interface ShareProgress {
  /** Story title, or what the numbers are about. */
  title: string
  /** ISO 639-1 language code of the title. */
  language: string
  /** Line under the title, in the words of the person who shares it. */
  meta: string
  /** Measures in reading order. */
  stats: Stat[]
  /** Drawing on the card. */
  illustration: IllustrationProps['name']
}

export interface ShareCardProps extends ShareProgress {
  /** Colors and icon of the card. */
  theme: ShareTheme
}

const props = defineProps<ShareCardProps>()

const themeStyle = computed(() => createShareThemeStyle(props.theme))

// A zero says nothing good, so it is left out.
const shownStats = computed(() =>
  props.stats
    .filter((stat) => stat.parts.some((part) => part.value > 0))
    .map((stat) => ({
      ...stat,
      amount: stat.parts
        .map((part) => `${part.value.toLocaleString('en-GB')}${part.suffix}`)
        .join(' '),
    })),
)
</script>

<template>
  <div class="@container w-full">
    <div
      :style="themeStyle"
      class="card relative flex aspect-4/5 flex-col justify-between overflow-hidden p-[1.2em]"
    >
      <p class="flex items-center gap-[0.4em] text-[0.8em] font-semibold tracking-tight">
        <Icon name="brand:logo" class="size-[1.4em] shrink-0" aria-hidden="true" />
        Lantice
      </p>

      <UiSquiggle
        :waves="4"
        class="absolute top-[6.5%] right-[7%] w-[4em] rotate-6 text-(--share-accent)"
      />
      <Icon
        v-if="theme.icon"
        :name="theme.icon"
        class="absolute top-[24%] left-[9%] size-[1.6em] -rotate-12 text-(--share-accent)"
        aria-hidden="true"
      />

      <UiIllustration :name="illustration" alt="" figure-class="w-[60%]" />

      <div class="flex flex-col gap-[0.35em]">
        <p
          dir="auto"
          :lang="language"
          class="line-clamp-3 text-left text-[1.25em] leading-[1.2] font-semibold tracking-tight text-balance [word-break:auto-phrase]"
        >
          {{ title }}
        </p>
        <p class="text-[0.75em]">{{ meta }}</p>
      </div>

      <dl class="grid grid-cols-2 gap-x-[1em] gap-y-[0.5em]">
        <div
          v-for="stat in shownStats"
          :key="stat.id"
          class="flex flex-col-reverse justify-end"
        >
          <dt class="text-[0.65em] leading-snug">{{ stat.label }}</dt>
          <dd class="text-[0.95em] leading-tight font-semibold tabular-nums">
            {{ stat.amount }}
          </dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
/* Sizes follow the width of the card, so the picture is the same on every screen. */
.card {
  font-size: calc(100cqw / 18);
}
</style>
