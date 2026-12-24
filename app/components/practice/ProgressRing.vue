<script setup lang="ts">
import { computed, useId } from 'vue'

export interface ProgressRingProps {
  /** Share done, from 0 to 100. */
  percent: number
}

const props = defineProps<ProgressRingProps>()

const { radius, ditherStep } = useAppConfig().typing.ring
const circumference = 2 * Math.PI * radius

const halfDitherId = useId()
const quarterDitherId = useId()
const halfDither = `url(#${halfDitherId})`
const quarterDither = `url(#${quarterDitherId})`

/** Dash lengths that draw the filled arc, then a half and a quarter dither at its end. */
const ring = computed(() => {
  const filled = (circumference * props.percent) / 100
  const hasDither = props.percent < 100 && filled > ditherStep * 2
  const solid = hasDither ? filled - ditherStep * 2 : filled
  return {
    hasDither,
    solid: `${solid} ${circumference}`,
    step: `${ditherStep} ${circumference}`,
    halfOffset: -solid,
    quarterOffset: -(solid + ditherStep),
  }
})
</script>

<template>
  <svg viewBox="0 0 28 28" class="size-7 -rotate-90" aria-hidden="true">
    <defs>
      <pattern :id="halfDitherId" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="2" height="2" class="fill-(--accent-fill)" />
        <rect x="2" y="2" width="2" height="2" class="fill-(--accent-fill)" />
      </pattern>
      <pattern :id="quarterDitherId" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="2" height="2" class="fill-(--accent-fill)" />
      </pattern>
    </defs>
    <circle
      cx="14"
      cy="14"
      :r="radius"
      fill="none"
      stroke-width="4"
      class="stroke-(--surface-subtle)"
    />
    <circle
      cx="14"
      cy="14"
      :r="radius"
      fill="none"
      stroke-width="4"
      :stroke-dasharray="ring.solid"
      class="stroke-(--accent-fill)"
    />
    <template v-if="ring.hasDither">
      <circle
        cx="14"
        cy="14"
        :r="radius"
        fill="none"
        stroke-width="4"
        :stroke="halfDither"
        :stroke-dasharray="ring.step"
        :stroke-dashoffset="ring.halfOffset"
      />
      <circle
        cx="14"
        cy="14"
        :r="radius"
        fill="none"
        stroke-width="4"
        :stroke="quarterDither"
        :stroke-dasharray="ring.step"
        :stroke-dashoffset="ring.quarterOffset"
      />
    </template>
  </svg>
</template>
