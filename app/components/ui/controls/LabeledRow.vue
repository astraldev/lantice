<script setup lang="ts">
import { computed } from 'vue'

export interface LabeledRowProps {
  /** Name of the control. */
  label: string
  /** One short line, when the name does not say enough. @default '' */
  description?: string
  /** Id of the control, which makes the text its label. @default undefined */
  controlId?: string
}

const props = withDefaults(defineProps<LabeledRowProps>(), {
  description: '',
  controlId: undefined,
})

const tag = computed(() => (props.controlId ? 'label' : 'div'))
</script>

<template>
  <div class="flex min-h-11 w-full items-center justify-between gap-4">
    <component :is="tag" :for="controlId" class="flex flex-col gap-0.5">
      <span class="font-medium">{{ label }}</span>
      <slot name="description">
        <span v-if="description" class="text-(--ink-secondary)">{{ description }}</span>
      </slot>
    </component>
    <slot />
  </div>
</template>
