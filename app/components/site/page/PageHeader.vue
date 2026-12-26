<script setup lang="ts">
export interface PageHeaderProps {
  /** Page heading. */
  title: string
  /** One plain sentence under the heading. @default '' */
  lead?: string
}

withDefaults(defineProps<PageHeaderProps>(), { lead: '' })
</script>

<template>
  <header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
    <div class="flex flex-col gap-1.5">
      <div class="flex flex-wrap items-center gap-x-4">
        <h1
          data-view="page-title"
          class="text-3xl leading-11 font-semibold tracking-tight text-balance sm:text-4xl"
        >
          <bdi>{{ title }}</bdi>
        </h1>
        <SyncBadge />
      </div>
      <p v-if="lead" data-view="page-lead" class="max-w-[65ch] text-(--ink-secondary)">
        {{ lead }}
      </p>
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-3">
      <slot />
    </div>
  </header>
</template>
