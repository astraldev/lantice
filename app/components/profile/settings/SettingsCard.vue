<script setup lang="ts">
export interface SettingsCardProps {
  /** Name of the group. */
  title: string
  /** What the group is for, in one sentence. @default '' */
  description?: string
}

withDefaults(defineProps<SettingsCardProps>(), { description: '' })
</script>

<template>
  <section
    class="flex flex-col items-start gap-5 max-md:not-first:divider md:nth-[n+3]:divider"
  >
    <header class="flex flex-col gap-1">
      <h2 class="text-2xl font-semibold tracking-tight">{{ title }}</h2>
      <p v-if="description" class="text-(--ink-secondary)">{{ description }}</p>
    </header>
    <slot />
  </section>
</template>
