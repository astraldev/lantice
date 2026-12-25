<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed } from 'vue'

import { useTypingStore } from '~/practice/stores/typing'

export interface HeaderProps {
  /** Title of the text. */
  title: string
  /** Language and level, such as `French A1`. */
  levelLabel: string
  /** Practice time, such as `0:42`. Not shown when missing. */
  formattedDuration?: string
  /** Whether the pause button is enabled. The button is not shown when this is missing. */
  canPause?: boolean
  /** Page that the close button opens. @default '/practice' */
  closePath?: string
}

const emit = defineEmits<{
  paused: []
}>()

withDefaults(defineProps<HeaderProps>(), {
  formattedDuration: undefined,
  canPause: undefined,
  closePath: '/practice',
})

const typing = useTypingStore('session')

const sentenceCount = computed(() => typing.text?.sentences.length ?? 0)
const sentenceLabel = computed(() =>
  sentenceCount.value > 0 ? `${typing.core.sentenceIndex + 1} / ${sentenceCount.value}` : '',
)
const progressPercent = computed(
  () => (typing.core.sentenceIndex / Math.max(sentenceCount.value, 1)) * 100,
)
const ringLabel = computed(
  () => `Practice details, ${Math.round(progressPercent.value)}% done`,
)
</script>

<template>
  <header class="sticky top-0 z-20 bg-(--surface-page)">
    <div
      class="mx-auto flex w-full max-w-5xl items-center gap-2 px-7.5 pt-2 sm:gap-3 sm:px-10.5 sm:pt-3 standalone:pt-4"
    >
      <UiButton
        data-action="leave-story"
        variant="icon"
        :to="closePath"
        aria-label="Leave"
        button-class="-ml-2 pointer-coarse:-ml-3"
      >
        <Icon name="lucide:x" class="size-5" />
      </UiButton>
      <progress
        :value="progressPercent"
        max="100"
        aria-label="Practice progress"
        class="story-progress h-2 min-w-0 flex-1 compact:hidden"
      />
      <PopoverRoot>
        <PopoverTrigger
          data-action="open-story-details"
          :aria-label="ringLabel"
          class="hidden size-9 press place-items-center rounded-full compact:grid"
        >
          <PracticeHeaderProgressRing :percent="progressPercent" />
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            data-view="story-details"
            side="bottom"
            align="start"
            :side-offset="6"
            class="z-30 flex max-w-72 origin-(--reka-popover-content-transform-origin) animate-grow flex-col gap-0.5 panel border border-(--border-subtle) px-4 py-3 text-sm text-(--ink-secondary) shadow-lg focus:outline-hidden data-[state=closed]:animate-shrink"
          >
            <bdi class="font-medium text-(--ink-primary)">{{ title }}</bdi>
            <span>{{ levelLabel }} · sentence {{ sentenceLabel }}</span>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <span class="hidden flex-1 compact:block" />
      <SiteHeaderOfflineBadge />
      <span
        v-if="formattedDuration"
        data-view="timer"
        class="w-10 text-right text-sm text-(--ink-secondary) tabular-nums"
      >
        {{ formattedDuration }}
      </span>
      <UiButton
        v-if="canPause !== undefined"
        data-action="pause"
        variant="icon"
        aria-label="Pause"
        button-class="-mr-2 pointer-coarse:-mr-3"
        :disabled="!canPause"
        @click="emit('paused')"
      >
        <Icon name="lucide:pause" class="size-5" />
      </UiButton>
    </div>
    <h1
      data-view="page-title"
      class="mx-auto w-full max-w-5xl px-7.5 pb-2 text-sm font-normal text-(--ink-secondary) sm:px-10.5 compact:sr-only"
    >
      <bdi class="font-medium text-(--ink-primary)">{{ title }}</bdi>
      <span class="ml-2 whitespace-nowrap">{{ levelLabel }}</span>
      <span data-view="sentence-position" class="ml-2 whitespace-nowrap tabular-nums">{{
        sentenceLabel
      }}</span>
    </h1>
  </header>
</template>
