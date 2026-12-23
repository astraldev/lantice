<script setup lang="ts">
export interface StatusProps {
  /** Lucide icon name. */
  icon: string
  /** What is happening, in one sentence. */
  text: string
}

defineProps<StatusProps>()
</script>

<template>
  <div class="flex animate-appear flex-col gap-6">
    <div class="flex items-center gap-5 py-4" role="status">
      <UiDisc><Icon :name="icon" class="size-7" /></UiDisc>
      <p class="text-lg text-balance">{{ text }}</p>
    </div>
    <footer v-if="$slots.default" class="flex flex-wrap items-center justify-end gap-3">
      <slot />
    </footer>
  </div>
</template>
