<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import { computed, onMounted, shallowRef } from 'vue'

import { useEffectsStore } from '~/stores/profile/effects'

export interface Stat {
  /** Stable name of the measure. */
  id: string
  /** What the numbers measure. */
  label: string
  /** Numbers in reading order, each with the unit written after it. */
  parts: { value: number; suffix: string }[]
}

export interface StatListProps {
  /** Measures in reading order. */
  stats: Stat[]
  /** The digits stay at zero until this is true, then roll to their values. */
  isReady: boolean
}

const props = defineProps<StatListProps>()

const effects = useEffectsStore()
const isMounted = shallowRef(false)

const shownStats = computed(() => {
  const isRolling = isMounted.value && props.isReady
  return props.stats.map((stat) => ({
    ...stat,
    parts: stat.parts.map((part) => ({ ...part, value: isRolling ? part.value : 0 })),
  }))
})

onMounted(() => {
  isMounted.value = true
})
</script>

<template>
  <dl class="grid gap-4">
    <div
      v-for="stat in shownStats"
      :key="stat.id"
      data-view="stat"
      :data-value="stat.id"
      class="flex flex-col-reverse justify-end"
    >
      <dt class="text-(--ink-secondary)">{{ stat.label }}</dt>
      <dd class="flex flex-wrap gap-x-2 text-2xl font-semibold tabular-nums sm:text-3xl">
        <NumberFlow
          v-for="part in stat.parts"
          :key="part.suffix"
          :value="part.value"
          :data-amount="part.value"
          :animated="!effects.isReduced"
          :suffix="part.suffix"
          locales="en-GB"
        />
      </dd>
    </div>
  </dl>
</template>
