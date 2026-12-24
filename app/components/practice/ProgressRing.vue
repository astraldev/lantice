<script setup lang="ts">
import { computed, useId } from 'vue'

export interface ProgressRingProps {
  /** Share done, from 0 to 100. */
  percent: number
}

const props = defineProps<ProgressRingProps>()

const RADIUS = 11
const STROKE = 4
/** Arc of each dithered step at the end of the filled part. */
const DITHER_STEP = 5
const SIZE = 2 * RADIUS + STROKE + 2
const CENTER = SIZE / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const halfDitherId = useId()
const quarterDitherId = useId()

/** Arcs drawn over the track: the filled part, then a half and a quarter dither at its end. */
const arcs = computed(() => {
  const filled = (CIRCUMFERENCE * props.percent) / 100
  const hasDither = props.percent < 100 && filled > DITHER_STEP * 2
  const solid = hasDither ? filled - DITHER_STEP * 2 : filled
  const step = `${DITHER_STEP} ${CIRCUMFERENCE}`
  const solidArc = {
    key: 'solid',
    dash: `${solid} ${CIRCUMFERENCE}`,
    offset: 0,
    stroke: 'var(--accent-fill)',
  }
  if (!hasDither) {
    return [solidArc]
  }
  return [
    solidArc,
    { key: 'half', dash: step, offset: -solid, stroke: `url(#${halfDitherId})` },
    {
      key: 'quarter',
      dash: step,
      offset: -(solid + DITHER_STEP),
      stroke: `url(#${quarterDitherId})`,
    },
  ]
})
</script>

<template>
  <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="size-7 -rotate-90" aria-hidden="true">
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
      :cx="CENTER"
      :cy="CENTER"
      :r="RADIUS"
      fill="none"
      :stroke-width="STROKE"
      class="stroke-(--surface-subtle)"
    />
    <circle
      v-for="arc in arcs"
      :key="arc.key"
      :cx="CENTER"
      :cy="CENTER"
      :r="RADIUS"
      fill="none"
      :stroke-width="STROKE"
      :stroke="arc.stroke"
      :stroke-dasharray="arc.dash"
      :stroke-dashoffset="arc.offset"
    />
  </svg>
</template>
