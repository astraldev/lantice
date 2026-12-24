<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, useId } from 'vue'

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

const props = defineProps<HeaderProps>()

const RING_RADIUS = 11
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
/** Arc of each dithered step at the ring's leading end, like the end of the progress bar. */
const DITHER_STEP = 5

const halfDitherId = useId()
const quarterDitherId = useId()
const halfDither = `url(#${halfDitherId})`
const quarterDither = `url(#${quarterDitherId})`

/** Dash lengths that draw the filled arc, then a half and a quarter dither at its end. */
const ring = computed(() => {
  const filled = (RING_LENGTH * props.progressPercent) / 100
  const hasDither = props.progressPercent < 100 && filled > DITHER_STEP * 2
  const solid = hasDither ? filled - DITHER_STEP * 2 : filled
  return {
    hasDither,
    solid: `${solid} ${RING_LENGTH}`,
    step: `${DITHER_STEP} ${RING_LENGTH}`,
    halfOffset: -solid,
    quarterOffset: -(solid + DITHER_STEP),
  }
})
const ringLabel = computed(() => `Story details, ${Math.round(props.progressPercent)}% done`)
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
        class="story-progress h-2 min-w-0 flex-1 max-sm:hidden"
      />
      <!-- On a phone the details fold into a ring, which leaves the story more room. -->
      <PopoverRoot>
        <PopoverTrigger
          data-action="open-story-details"
          :aria-label="ringLabel"
          class="grid size-9 press place-items-center rounded-full sm:hidden"
        >
          <svg viewBox="0 0 28 28" class="size-7 -rotate-90" aria-hidden="true">
            <defs>
              <pattern :id="halfDitherId" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect width="2" height="2" class="fill-(--accent-fill)" />
                <rect x="2" y="2" width="2" height="2" class="fill-(--accent-fill)" />
              </pattern>
              <pattern
                :id="quarterDitherId"
                width="4"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <rect width="2" height="2" class="fill-(--accent-fill)" />
              </pattern>
            </defs>
            <circle
              cx="14"
              cy="14"
              :r="RING_RADIUS"
              fill="none"
              stroke-width="4"
              class="stroke-(--surface-subtle)"
            />
            <circle
              cx="14"
              cy="14"
              :r="RING_RADIUS"
              fill="none"
              stroke-width="4"
              :stroke-dasharray="ring.solid"
              class="stroke-(--accent-fill)"
            />
            <template v-if="ring.hasDither">
              <circle
                cx="14"
                cy="14"
                :r="RING_RADIUS"
                fill="none"
                stroke-width="4"
                :stroke="halfDither"
                :stroke-dasharray="ring.step"
                :stroke-dashoffset="ring.halfOffset"
              />
              <circle
                cx="14"
                cy="14"
                :r="RING_RADIUS"
                fill="none"
                stroke-width="4"
                :stroke="quarterDither"
                :stroke-dasharray="ring.step"
                :stroke-dashoffset="ring.quarterOffset"
              />
            </template>
          </svg>
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            data-view="story-details"
            side="bottom"
            align="start"
            :side-offset="6"
            class="z-30 flex max-w-72 origin-(--reka-popover-content-transform-origin) animate-grow flex-col gap-0.5 panel border border-(--border-subtle) px-4 py-3 text-sm text-(--ink-secondary) shadow-lg focus:outline-none data-[state=closed]:animate-shrink"
          >
            <bdi class="font-medium text-(--ink-primary)">{{ title }}</bdi>
            <span>{{ levelLabel }} · sentence {{ sentenceLabel }}</span>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <span class="flex-1 sm:hidden" />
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
      class="mx-auto w-full max-w-5xl px-5 pb-2 text-sm font-normal text-(--ink-secondary) max-sm:sr-only sm:px-8"
    >
      <bdi class="font-medium text-(--ink-primary)">{{ title }}</bdi>
      <span class="ml-2 whitespace-nowrap">{{ levelLabel }}</span>
      <span data-view="sentence-position" class="ml-2 whitespace-nowrap tabular-nums">{{
        sentenceLabel
      }}</span>
    </h1>
  </header>
</template>
