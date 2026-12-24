<script setup lang="ts">
export interface HeaderProps {
  /** Target-language story title. */
  title: string
  /** Language and level, such as `French A1`. */
  levelLabel: string
  /** Practice time without pauses, such as `0:42`. */
  formattedDuration: string
  /** Share of the story translated so far, from 0 to 100. */
  progressPercent: number
  /** Current sentence and total, such as `3 / 12`. */
  sentenceLabel: string
  /** False once the story is finished and there is nothing to pause. */
  canPause: boolean
}

const emit = defineEmits<{
  paused: []
}>()

defineProps<HeaderProps>()
</script>

<template>
  <header class="sticky top-0 z-20 bg-(--surface-page)">
    <div
      class="mx-auto flex w-full max-w-5xl items-center gap-2 px-5 pt-2 sm:gap-3 sm:px-8 sm:pt-3"
    >
      <UiButton
        data-action="leave-story"
        variant="icon"
        to="/practice"
        aria-label="Leave story"
        button-class="-ml-2 pointer-coarse:-ml-3"
      >
        <Icon name="lucide:x" class="size-5" aria-hidden="true" />
      </UiButton>
      <progress
        :value="progressPercent"
        max="100"
        aria-label="Story progress"
        class="story-progress h-2 min-w-0 flex-1"
      />
      <SiteOfflineBadge />
      <span class="w-10 text-right text-sm text-(--ink-secondary) tabular-nums">
        {{ formattedDuration }}
      </span>
      <UiButton
        data-action="pause"
        variant="icon"
        aria-label="Pause"
        button-class="-mr-2 pointer-coarse:-mr-3"
        :disabled="!canPause"
        @click="emit('paused')"
      >
        <Icon name="lucide:pause" class="size-5" aria-hidden="true" />
      </UiButton>
    </div>
    <h1
      class="mx-auto w-full max-w-5xl px-5 pb-2 text-sm font-normal text-(--ink-secondary) sm:px-8"
    >
      <bdi class="font-medium text-(--ink-primary)">{{ title }}</bdi>
      <span class="ml-2 whitespace-nowrap">{{ levelLabel }}</span>
      <span data-view="sentence-position" class="ml-2 whitespace-nowrap tabular-nums">{{
        sentenceLabel
      }}</span>
    </h1>
  </header>
</template>
