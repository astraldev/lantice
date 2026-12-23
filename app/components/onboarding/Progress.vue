<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const STEPS = [1, 2] as const

const barVariants = cva('h-1 w-10 rounded-full transition-colors', {
  variants: {
    active: {
      true: 'bg-(--accent-primary)',
      false: 'bg-(--border-subtle)',
    },
  },
})

export interface ProgressProps {
  /** Active onboarding step number. */
  currentStep: 1 | 2
}

const props = defineProps<ProgressProps>()

const stepBars = computed(() =>
  STEPS.map((step) => ({
    step,
    barClass: barVariants({ active: step <= props.currentStep }),
  })),
)

const stepText = computed(() => `Step ${props.currentStep} of ${STEPS.length}`)
</script>

<template>
  <div class="flex items-center gap-3">
    <div class="flex items-center gap-1.5" aria-hidden="true">
      <span v-for="item in stepBars" :key="item.step" :class="item.barClass" />
    </div>
    <span class="text-base text-(--ink-muted) tabular-nums">{{ stepText }}</span>
  </div>
</template>
