<script setup lang="ts">
export interface SkeletonProps {
  /** Number of placeholder shapes. */
  count: number
  /** Size and corners of one shape. */
  shapeClass: string
}

defineProps<SkeletonProps>()
</script>

<template>
  <div role="status">
    <span class="sr-only">Loading</span>
    <span
      v-for="index in count"
      :key="index"
      :class="shapeClass"
      class="block animate-pulse bg-(--surface-subtle)"
      aria-hidden="true"
    />
  </div>
</template>
