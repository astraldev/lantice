<script setup lang="ts">
export interface SettingsCardProps {
  /** Name of the group. */
  title: string
}

defineProps<SettingsCardProps>()
</script>

<template>
  <section class="flex flex-col items-start gap-5">
    <h2 class="text-2xl font-semibold tracking-tight">{{ title }}</h2>
    <slot />
  </section>
</template>
