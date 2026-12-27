<script setup lang="ts">
import { computed } from 'vue'

import { usePageSeo } from '~/composables/page/usePageSeo'
import { useContinuePractice } from '~/practice/routes/useContinuePractice'
import { LANGUAGE_NAMES } from '~/utils/languages'

definePageMeta({ hasLanguageControl: true })

const FEATURES = [
  {
    icon: 'lucide:book-open',
    title: 'Practice at your level',
    detail:
      'The easiest stories use a beginner’s first words in very short sentences. The hardest stories are longer and use idioms.',
  },
  {
    icon: 'lucide:lightbulb',
    title: 'Help while typing',
    detail:
      'When you are stuck on a word, the app can fill in its next letter, and you type the rest.',
  },
  {
    icon: 'lucide:bookmark',
    title: 'Look up missed words',
    detail:
      'A word you miss is saved on your profile, where you can open it to see what it means. A word you already know is saved when you miss it twice in a row.',
  },
]

const continuePractice = useContinuePractice()
const startButton = computed(() =>
  continuePractice.hasPracticed.value
    ? {
        action: 'continue-practice',
        to: continuePractice.path.value,
        label: continuePractice.label.value,
      }
    : { action: 'get-started', to: '/onboarding', label: 'Get started' },
)

useHead({ titleTemplate: '%s' })
usePageSeo({
  title: 'Lantice: language practice',
  imageTitle: 'Language practice',
  description: 'Practice a language by translating short stories, one word at a time.',
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-16 sm:gap-24">
    <section
      data-stagger
      class="grid flex-1 items-center gap-14 max-sm:pt-6 md:grid-cols-2 md:gap-10 lg:gap-16"
    >
      <div data-stagger class="flex flex-col items-start gap-8 sm:gap-6">
        <h1
          data-view="page-title"
          class="text-4xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08] lg:text-6xl"
        >
          Practice with short stories
        </h1>
        <p class="max-w-[38ch] text-lg leading-relaxed text-(--ink-secondary)">
          Pick either {{ LANGUAGE_NAMES }}, then translate stories either
          <b>to or from English</b>.
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <UiButton :data-action="startButton.action" variant="primary" :to="startButton.to">{{
            startButton.label
          }}</UiButton>
          <CourseLanguagePicker data-action="choose-language" />
        </div>
      </div>

      <div class="-mx-2.5 stage px-5 pt-4 pb-6 sm:mx-0 sm:px-8 sm:pb-8">
        <UiIllustration
          name="reading-side"
          alt="A person sitting on the ground reading a book beside a potted plant"
          has-backdrop
          figure-class="pointer-events-none max-w-sm"
        />
        <!-- The demo animates the height of its parent. -->
        <div>
          <PracticeTypingDemo />
        </div>
      </div>
    </section>

    <ul
      data-stagger
      aria-label="About the stories"
      class="grid gap-8 max-sm:px-2.5 sm:grid-cols-3"
    >
      <li v-for="feature in FEATURES" :key="feature.title" class="flex flex-col gap-2">
        <Icon :name="feature.icon" class="size-7 text-(--accent)" />
        <h2 class="text-xl font-semibold tracking-tight">{{ feature.title }}</h2>
        <p class="leading-relaxed text-(--ink-secondary)">{{ feature.detail }}</p>
      </li>
    </ul>
  </div>
</template>
