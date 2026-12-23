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
  <div role="group" :aria-label="label" class="flex flex-wrap gap-2">
    <button
      v-for="char in characters"
      :key="char"
      type="button"
      class="size-11 raised rounded-2xl border border-(--border-subtle) bg-(--surface-subtle) text-lg font-medium transition hover:border-(--border-strong)"
      @mousedown.prevent
      @click="insertAccent(char)"
    >
      {{ char }}
    </button>
  </div>
</template>
