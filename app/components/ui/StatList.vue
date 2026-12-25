<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import { useMounted } from '@vueuse/core'
import { computed } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'

export interface Stat {
  /** Stable name of the measure. */
  id: string
  /** What the numbers measure. */
  label: string
  /** Numbers with the unit after each, such as `2 h` and `5 min`. */
  parts: { value: number; suffix: string }[]
}

export interface StatListProps {
  /** Measures in reading order. */
  stats: Stat[]
  /** The numbers show zero until this is true, and then roll to their values. */
  isReady: boolean
}

const props = defineProps<StatListProps>()

const settings = useSettingsStore()
const isMounted = useMounted()

const shownStats = computed(() => {
  const isRolling = isMounted.value && props.isReady
  return props.stats.map((stat) => ({
    ...stat,
    parts: stat.parts.map((part) => ({ ...part, value: isRolling ? part.value : 0 })),
  }))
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
          :animated="!settings.isMotionReduced"
          :suffix="part.suffix"
          locales="en-GB"
        />
      </dd>
    </div>
  </dl>
</template>
