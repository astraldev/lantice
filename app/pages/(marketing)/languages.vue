<script setup lang="ts">
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

const availableLanguages = SUPPORTED_LANGUAGES.filter((entry) => entry.available)
const upcomingLanguages = SUPPORTED_LANGUAGES.filter((entry) => !entry.available)

useSeoMeta({
  title: 'Languages',
  description: 'Browse supported languages and CEFR A1 to B2 graded story tracks.',
})
</script>

<template>
  <div class="flex flex-col gap-12">
    <header class="flex max-w-2xl flex-col gap-2.5">
      <h1 class="text-4xl font-medium tracking-tight sm:text-5xl">Languages</h1>
      <p class="text-base leading-relaxed text-(--ink-secondary)">
        Graded stories from CEFR A1 to B2 sourced from MeloLingua. Start with French A1 today.
      </p>
    </header>

    <section aria-label="Available now" class="flex flex-col gap-4">
      <h2 class="text-base font-medium text-(--ink-muted)">Available now</h2>

      <ul class="grid gap-4">
        <li
          v-for="item in availableLanguages"
          :key="item.code"
          class="flex flex-col gap-6 rounded-xl bg-(--surface-elevated) p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div class="flex items-start gap-5">
            <span
              class="flex size-14 shrink-0 items-center justify-center rounded-xl bg-(--accent-primary-soft) text-2xl font-medium text-(--accent-primary)"
              aria-hidden="true"
            >
              {{ item.monogram }}
            </span>

            <div class="flex flex-col gap-2">
              <div class="flex flex-wrap items-baseline gap-3">
                <h3 class="text-3xl font-medium tracking-tight text-(--ink-primary)">
                  {{ item.nativeName }}
                </h3>
                <span class="text-base text-(--ink-secondary)">{{ item.name }}</span>
              </div>

              <p class="text-lg text-(--ink-secondary)">“{{ item.samplePhrase }}”</p>

              <div class="flex flex-wrap items-center gap-2 pt-1">
                <span
                  class="rounded-md bg-(--accent-primary-soft) px-2.5 py-0.5 text-base font-medium text-(--accent-primary)"
                >
                  A1 ready
                </span>
                <span class="text-base text-(--ink-muted)">A2 · B1 · B2 planned</span>
              </div>
            </div>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-3">
            <UiButton variant="primary" :to="`/onboarding/${item.code}`">
              <span>Start {{ item.name }}</span>
              <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
            </UiButton>
          </div>
        </li>
      </ul>
    </section>

    <section aria-label="In preparation" class="flex flex-col gap-4">
      <h2 class="text-base font-medium text-(--ink-muted)">In preparation</h2>

      <ul class="divide-y divide-(--border-subtle) border-y border-(--border-subtle)">
        <li
          v-for="item in upcomingLanguages"
          :key="item.code"
          class="grid items-center gap-3 py-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto] sm:gap-6"
        >
          <div class="flex items-center gap-4">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--surface-subtle) text-lg font-medium text-(--ink-muted)"
              aria-hidden="true"
            >
              {{ item.monogram }}
            </span>
            <div class="flex flex-col">
              <span class="text-xl font-medium text-(--ink-primary)">{{
                item.nativeName
              }}</span>
              <span class="text-base text-(--ink-muted)">{{ item.name }}</span>
            </div>
          </div>

          <p class="truncate text-base text-(--ink-secondary)">
            {{ item.samplePhrase }}
          </p>

          <span class="text-base text-(--ink-muted) tabular-nums">A1–B2</span>
        </li>
      </ul>
    </section>
  </div>
</template>
