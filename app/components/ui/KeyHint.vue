<script setup lang="ts">
import { useMounted } from '@vueuse/core'
import { computed } from 'vue'

const MAC_LABELS = { Space: 'Space', Tab: '⇥ Tab', Alt: '⌥ Option' }

export interface KeyHintProps {
  /** Key to press, shown under its Mac name on a Mac. */
  name: keyof typeof MAC_LABELS
}

const props = defineProps<KeyHintProps>()

const isMounted = useMounted()
const isMac = computed(() => isMounted.value && navigator.userAgent.includes('Macintosh'))
const label = computed(() => (isMac.value ? MAC_LABELS[props.name] : props.name))
</script>

<template>
  <kbd
    class="rounded-md bg-(--surface-subtle) px-1.5 py-0.5 font-sans text-sm font-medium whitespace-nowrap text-(--ink-secondary) pointer-coarse:hidden"
  >
    {{ label }}
  </kbd>
</template>
