<script setup lang="ts">
import { computed } from 'vue'

export interface SquiggleProps {
  /** Number of waves in the line. */
  waves: 3 | 4
}

const props = defineProps<SquiggleProps>()

const viewBox = computed(() => `0 0 ${props.waves * 28 + 8} 24`)
const path = computed(() => `M4 12q14-16 28 0${'t28 0'.repeat(props.waves - 1)}`)
</script>

<template>
  <svg
    :viewBox="viewBox"
    fill="none"
    stroke="currentColor"
    stroke-width="5"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path :d="path" />
  </svg>
</template>
