<script setup lang="ts">
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

const LANGUAGE_NAMES = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(
  SUPPORTED_LANGUAGES.filter((entry) => entry.available).map((entry) => entry.name),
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
    detail: 'Skipped words are saved for review. No sign-up, everything stays on this device.',
  },
]
</script>

<template>
  <div class="flex flex-1 flex-col gap-16 sm:gap-24">
    <section class="grid flex-1 items-center gap-10 md:grid-cols-2 lg:gap-16">
      <div class="flex flex-col items-start gap-6">
        <h1
          class="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
        >
          Rewrite a story in a new language
        </h1>
        <p class="max-w-[38ch] text-lg leading-relaxed text-(--ink-secondary)">
          Read it in English. Type it in {{ LANGUAGE_NAMES }}.
        </p>
        <UiButton variant="primary" to="/onboarding">Get started</UiButton>
      </div>

      <div>
        <UiIllustration
          light-src="/illustrations/reading-side-light.svg"
          dark-src="/illustrations/reading-side-dark.svg"
          alt="A person sitting on the ground reading a book beside a potted plant"
          preload
          figure-class="pointer-events-none relative z-10 -mt-16 -mb-[10%] max-w-md"
        />
        <HomeTypingDemo />
      </div>
    </section>

    <ol aria-label="How it works" class="grid gap-8 sm:grid-cols-3">
      <li v-for="step in STEPS" :key="step.title" class="flex flex-col gap-2">
        <Icon :name="step.icon" class="size-7 text-(--accent-primary)" aria-hidden="true" />
        <h2 class="text-xl font-semibold tracking-tight">{{ step.title }}</h2>
        <p class="leading-relaxed text-(--ink-secondary)">{{ step.detail }}</p>
      </li>
    </ol>
  </div>
</template>
