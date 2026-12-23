<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'

const tileVariants = cva(
  'group flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)',
  {
    variants: {
      available: {
        true: 'cursor-pointer border-(--border-subtle) bg-(--surface-elevated) hover:border-(--accent-primary)',
        false: 'cursor-not-allowed border-(--border-subtle) bg-(--surface-page) opacity-45',
      },
    },
  },
)

const monogramVariants = cva(
  'flex size-10 shrink-0 items-center justify-center rounded-lg text-base font-medium',
  {
    variants: {
      available: {
        true: 'bg-(--accent-primary-soft) text-(--accent-primary)',
        false: 'bg-(--surface-subtle) text-(--ink-muted)',
      },
    },
  },
)

export interface LanguageStepProps {
  /** Languages presented for selection. */
  languages: LanguageCatalogEntry[]
}

const props = defineProps<LanguageStepProps>()

const languageCards = computed(() =>
  props.languages.map((item) => ({
    ...item,
    route: `/onboarding/${item.code}`,
    tileClass: tileVariants({ available: item.available }),
    monogramClass: monogramVariants({ available: item.available }),
  })),
)
</script>

<template>
  <section aria-label="Choose a language" class="flex flex-col gap-8">
    <header class="flex flex-col gap-2">
      <h1 class="text-3xl font-medium tracking-tight sm:text-4xl">
        Which language are you learning?
      </h1>
      <p class="text-base text-(--ink-secondary)">
        You can switch languages anytime from your profile.
      </p>
    </header>

    <ul class="grid gap-3 sm:grid-cols-2">
      <li v-for="item in languageCards" :key="item.code">
        <NuxtLink v-if="item.available" :to="item.route" :class="item.tileClass">
          <span class="flex items-center gap-3.5">
            <span :class="item.monogramClass" aria-hidden="true">{{ item.monogram }}</span>
            <span class="flex flex-col">
              <span class="text-lg font-medium text-(--ink-primary)">{{
                item.nativeName
              }}</span>
              <span class="text-base text-(--ink-secondary)">{{ item.name }}</span>
            </span>
          </span>

          <Icon
            name="lucide:chevron-right"
            class="size-5 shrink-0 text-(--ink-muted) transition-transform group-hover:translate-x-0.5 group-hover:text-(--accent-primary)"
            aria-hidden="true"
          />
        </NuxtLink>

        <div v-else :class="item.tileClass" aria-disabled="true">
          <span class="flex items-center gap-3.5">
            <span :class="item.monogramClass" aria-hidden="true">{{ item.monogram }}</span>
            <span class="flex flex-col">
              <span class="text-lg font-medium text-(--ink-primary)">{{
                item.nativeName
              }}</span>
              <span class="text-base text-(--ink-secondary)">{{ item.name }}</span>
            </span>
          </span>

          <span class="text-base text-(--ink-muted)">Soon</span>
        </div>
      </li>
    </ul>
  </section>
</template>
