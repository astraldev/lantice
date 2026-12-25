<script setup lang="ts">
export interface AccentBarProps {
  /** Special characters to insert. */
  characters: string[]
  /** Name of the button group, for screen readers. */
  label: string
}

const emit = defineEmits<{
  inserted: [char: string]
}>()

defineProps<AccentBarProps>()
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap gap-2">
    <button
      v-for="char in characters"
      :key="char"
      data-action="insert-accent"
      :data-value="char"
      type="button"
      class="size-11 raised rounded-2xl border border-(--border-subtle) bg-(--surface-subtle) text-lg font-medium transition hover:border-(--border-strong)"
      @mousedown.prevent
      @click="emit('inserted', char)"
    >
      {{ char }}
    </button>
  </div>
</template>
