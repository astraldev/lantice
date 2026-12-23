<script setup lang="ts">
export interface CardProps {
  /** Name of the setting. */
  title: string
  /** What the setting is for, in one sentence. */
  description: string
}

defineProps<CardProps>()
</script>

<template>
  <section class="flex flex-col items-start gap-5 panel p-5 sm:p-6">
    <header class="flex flex-col gap-0.5">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <p class="text-(--ink-secondary)">{{ description }}</p>
    </header>
    <slot />
  </section>
</template>
