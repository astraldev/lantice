<script setup lang="ts">
import type { StorySource } from '#shared/types/corpus'

export interface StoryCreditProps {
  /** Where the story comes from. */
  source: StorySource
}

defineProps<StoryCreditProps>()
</script>

<template>
  <p class="text-(--ink-secondary)">
    Story from
    <a
      :href="source.attributionUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="underline underline-offset-4"
      >{{ source.dataset }}</a>, {{ source.license }}
  </p>
</template>
