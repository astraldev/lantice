<script setup lang="ts">
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { usePageSeo } from '~/composables/usePageSeo'

const LANGUAGE_NAMES = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(
  SUPPORTED_LANGUAGES.map((entry) => entry.name),
)

const STEPS = [
  {
    icon: 'lucide:book-open',
    title: 'Read a sentence',
    detail: 'Short stories, from beginner to upper intermediate.',
  },
  {
    icon: 'lucide:keyboard',
    title: 'Type it in the new language',
    detail: 'One word at a time, with the length of each word as a hint.',
  },
  {
    icon: 'lucide:bookmark',
    title: 'Skip what you don’t know',
    detail:
      'Your skipped words are saved, so you can practice them later. You do not need an account.',
  },
]

useHead({ titleTemplate: '%s' })
usePageSeo({
  title: 'Lantice: language practice',
  imageTitle: 'Language practice',
  description: 'Read a story in English and retype it in a new language, one word at a time.',
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-16 sm:gap-24">
    <section
      class="grid flex-1 items-center gap-14 max-sm:pt-6 md:grid-cols-2 md:gap-10 lg:gap-16"
    >
      <div class="flex flex-col items-start gap-8 sm:gap-6">
        <h1
          class="text-4xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08] lg:text-6xl"
        >
          Rewrite a story in a new language
        </h1>
        <p class="max-w-[38ch] text-lg leading-relaxed text-(--ink-secondary)">
          Read it in English. Type it in {{ LANGUAGE_NAMES }}.
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <UiButton data-action="get-started" variant="primary" to="/onboarding"
            >Get started</UiButton
          >
          <CourseLanguagePicker />
        </div>
      </div>

      <div class="stage px-5 pt-4 pb-6 sm:px-8 sm:pb-8">
        <UiIllustration
          name="reading-side"
          alt="A person sitting on the ground reading a book beside a potted plant"
          has-backdrop
          figure-class="pointer-events-none max-w-sm"
        />
        <PracticeTypingDemo />
      </div>
    </section>

    <ol data-stagger aria-label="How it works" class="grid gap-8 max-sm:px-2.5 sm:grid-cols-3">
      <li v-for="step in STEPS" :key="step.title" class="flex flex-col gap-2">
        <Icon :name="step.icon" class="size-7 text-(--accent)" aria-hidden="true" />
        <h2 class="text-xl font-semibold tracking-tight">{{ step.title }}</h2>
        <p class="leading-relaxed text-(--ink-secondary)">{{ step.detail }}</p>
      </li>
    </ol>
  </div>
</template>
