<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useAccountStore } from '~/stores/account'

const { hasAccount } = storeToRefs(useAccountStore())
</script>

<template>
  <header class="border-b border-(--border-subtle) bg-(--surface-page)">
    <div
      class="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8"
    >
      <NuxtLink
        to="/"
        class="inline-flex min-h-11 items-center gap-2.5 text-xl font-medium tracking-tight text-(--ink-primary) transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)"
      >
        <span
          class="inline-block size-2 rounded-full bg-(--accent-primary)"
          aria-hidden="true"
        />
        <span>Practice Language</span>
      </NuxtLink>

      <nav aria-label="Primary" class="flex items-center gap-6 text-base">
        <NuxtLink
          to="/languages"
          active-class="text-(--ink-primary) underline decoration-(--accent-primary) decoration-2 underline-offset-8"
          class="inline-flex min-h-11 items-center text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
        >
          Languages
        </NuxtLink>
        <NuxtLink
          v-if="hasAccount"
          to="/profile"
          active-class="text-(--ink-primary) underline decoration-(--accent-primary) decoration-2 underline-offset-8"
          class="inline-flex min-h-11 items-center text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
        >
          Profile
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>
