<script setup lang="ts">
export interface StatusMessageProps {
  /** Icon name from the lucide set. */
  icon: string
  /** What is happening, in one sentence. */
  text: string
}

defineProps<StatusMessageProps>()
</script>

<template>
  <div
    class="flex flex-1 flex-col items-center justify-center gap-4 text-center"
    role="status"
  >
    <span
      class="flex size-16 items-center justify-center rounded-full bg-(--accent-primary-soft) text-(--accent-primary)"
    >
      <Icon :name="icon" class="size-7" aria-hidden="true" />
    </span>
    <p class="max-w-[34ch] text-lg text-balance">{{ text }}</p>
  </div>
</template>
