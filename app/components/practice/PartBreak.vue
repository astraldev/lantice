<script setup lang="ts">
export interface PartBreakProps {
  /** Title of the story being practiced. */
  storyTitle: string
  /** Part just finished, counted from 1. */
  finishedPart: number
  /** Parts in the story. */
  partCount: number
}

const emit = defineEmits<{
  continued: []
}>()

defineProps<PartBreakProps>()
</script>

<template>
  <section
    data-view="part-break"
    aria-label="Part finished"
    class="my-auto flex flex-col items-start gap-8 py-8"
  >
    <div class="flex flex-col gap-3">
      <h2 class="text-2xl font-semibold tracking-tight">
        Part {{ finishedPart }} of {{ partCount }} done
      </h2>
      <p class="text-(--ink-secondary)">
        <bdi class="font-medium text-(--ink-primary)">{{ storyTitle }}</bdi> goes on where you
        stopped, now or another time.
      </p>
    </div>
    <div class="flex flex-wrap gap-3">
      <UiButton data-action="next-part" variant="primary" @click="emit('continued')"
        >Continue</UiButton
      >
      <UiButton data-action="stop-between-parts" to="/practice">Stop here</UiButton>
    </div>
  </section>
</template>
