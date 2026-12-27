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
  /** Numbers with the unit after each, such as `2h` and `5m`. */
  parts: { value: number; suffix: string }[]
}

export interface StatListProps {
  /** Measures in reading order. */
  stats: Stat[]
  /** The numbers show zero until this is true, and then roll to their values. */
  isReady: boolean
}

const props = defineProps<StatListProps>()

defineSlots<{
  /**
   * A control after the label, such as one that opens more about the measure. Its
   * `after:absolute` layer can cover the whole measure, so all of it can be pressed.
   */
  action?: (props: { stat: Stat }) => unknown
}>()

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
      class="relative flex flex-col-reverse justify-end"
    >
      <dt class="whitespace-nowrap text-(--ink-secondary)">
        {{ stat.label }}
        <slot name="action" :stat="stat" />
      </dt>
      <dd
        class="flex gap-x-2 text-2xl font-semibold whitespace-nowrap tabular-nums sm:text-3xl"
      >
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
