<script setup lang="ts">
export interface AccentBarProps {
  /** Special characters available for quick insertion. */
  characters: string[]
  /** Accessible group label describing the character set. */
  label: string
}

const emit = defineEmits<{
  inserted: [char: string]
}>()

defineProps<AccentBarProps>()

function insertAccent(char: string) {
  emit('inserted', char)
}
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap items-center gap-1.5">
    <button
      v-for="char in characters"
      :key="char"
      type="button"
      class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-(--border-subtle) bg-(--surface-elevated) text-lg text-(--ink-primary) transition-colors hover:border-(--accent-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)"
      @mousedown.prevent
      @click="insertAccent(char)"
    >
      {{ char }}
    </button>
  </div>
</template>
