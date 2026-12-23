<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useAccountStore } from '~/stores/account'
import { formatPracticePath } from '~/utils/practiceRoute'

definePageMeta({ layout: 'landing' })

interface StepNote {
  number: string
  title: string
  detail: string
}

interface PillarNote {
  icon: string
  title: string
  detail: string
}

const STEPS: StepNote[] = [
  {
    number: '01',
    title: 'Pick a language and level',
    detail: 'Choose from CEFR A1 to B2 stories with English and target sentences aligned.',
  },
  {
    number: '02',
    title: 'Translate as you read',
    detail: 'Read the English story in context and type the target language word by word.',
  },
  {
    number: '03',
    title: 'Skip unknown words',
    detail: 'Press Tab to reveal a word you do not know and save it for later review.',
  },
]

const PILLARS: PillarNote[] = [
  {
    icon: 'lucide:hard-drive',
    title: 'Stays on your device',
    detail: 'Accounts, lessons, and skipped words live in IndexedDB with no server database.',
  },
  {
    icon: 'lucide:arrow-left-right',
    title: 'Transfer by request',
    detail:
      'Move progress to another browser with a live pairing code and zero stored snapshots.',
  },
  {
    icon: 'lucide:book-open',
    title: 'Open story corpus',
    detail:
      'Static graded stories from public-use datasets that cache locally for offline use.',
  },
]

const { account, hasAccount } = storeToRefs(useAccountStore())

const continueHref = computed(() => {
  if (!account.value) return '/onboarding'
  return formatPracticePath(account.value.targetLanguage, account.value.cefrLevel)
})

useHead({ titleTemplate: '%s' })
useSeoMeta({
  title: 'Practice Language',
  description: 'Translate graded stories word by word with local-first progress.',
})
</script>

<template>
  <main id="main-content" class="flex-1">
    <section class="mx-auto flex min-h-svh w-full max-w-5xl items-center px-5 py-12 sm:px-8">
      <div
        class="grid w-full items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-10 lg:gap-16"
      >
        <div class="flex flex-col items-center gap-8 text-center md:items-start md:text-left">
          <h1
            class="text-5xl leading-[1.06] font-medium tracking-tight text-(--ink-primary) sm:text-6xl lg:text-[4.25rem]"
          >
            Practice Language
          </h1>

          <div
            class="flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center"
          >
            <UiButton v-if="hasAccount" variant="primary" :to="continueHref">
              Continue lesson
            </UiButton>
            <UiButton v-else variant="primary" to="/onboarding">Get Started</UiButton>

            <UiButton v-if="hasAccount" variant="secondary" to="/profile">
              My profile
            </UiButton>

            <UiButton variant="secondary" to="/languages">See languages</UiButton>
          </div>
        </div>

        <Illustration
          light-src="/illustrations/reading-side-light.svg"
          dark-src="/illustrations/reading-side-dark.svg"
          alt="Line illustration of a person reading an open book"
          preload
          figure-class="max-w-sm md:max-w-md lg:max-w-lg"
        />
      </div>
    </section>

    <section aria-label="How a session works" class="border-t border-(--border-subtle)">
      <div
        class="mx-auto grid max-w-5xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16"
      >
        <Illustration
          light-src="/illustrations/reading-light.svg"
          dark-src="/illustrations/reading-dark.svg"
          alt="Line illustration of a reader sitting with a book"
          figure-class="max-w-xs sm:max-w-sm md:max-w-none"
        />

        <ol class="divide-y divide-(--border-subtle)">
          <li
            v-for="item in STEPS"
            :key="item.number"
            class="flex items-start gap-4 py-6 first:pt-0 last:pb-0"
          >
            <span
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-(--accent-primary-soft) text-base font-medium text-(--accent-primary) tabular-nums"
            >
              {{ item.number }}
            </span>
            <div class="flex flex-col gap-1.5">
              <h2 class="text-2xl font-medium tracking-tight">{{ item.title }}</h2>
              <p class="max-w-md text-base leading-relaxed text-(--ink-secondary)">
                {{ item.detail }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section
      aria-label="Local first design"
      class="border-t border-(--border-subtle) bg-(--surface-subtle)"
    >
      <div class="mx-auto grid max-w-5xl gap-8 px-5 py-20 sm:px-8 sm:py-24 md:grid-cols-3">
        <div v-for="item in PILLARS" :key="item.title" class="flex flex-col gap-3">
          <span
            class="inline-flex size-10 items-center justify-center rounded-lg bg-(--surface-elevated) text-(--accent-secondary)"
            aria-hidden="true"
          >
            <Icon :name="item.icon" class="size-5" />
          </span>
          <h2 class="text-xl font-medium tracking-tight">{{ item.title }}</h2>
          <p class="text-base leading-relaxed text-(--ink-secondary)">{{ item.detail }}</p>
        </div>
      </div>
    </section>
  </main>
</template>
