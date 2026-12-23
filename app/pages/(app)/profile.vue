<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, useId, watch } from 'vue'

import type { SkippedWordDisplayItem } from '~/components/SkippedWordList.vue'
import { useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { useSkippedWordsStore } from '~/stores/skippedWords'

const router = useRouter()
const nameInputId = useId()

const accountStore = useAccountStore()
const historyStore = usePracticeHistoryStore()
const skippedWordsStore = useSkippedWordsStore()

const { account } = storeToRefs(accountStore)
const { sessions, latestSession } = storeToRefs(historyStore)
const { sortedWords } = storeToRefs(skippedWordsStore)

const nameDraft = ref('')

const initials = computed(() => {
  const label = account.value?.displayName.trim() ?? 'L'
  return label.slice(0, 2).toUpperCase()
})

const skippedItems = computed<SkippedWordDisplayItem[]>(() =>
  sortedWords.value.map((entry) => ({
    key: entry.id,
    word: entry.word,
    gloss: entry.gloss,
    sourceSentence: entry.sourceSentence,
  })),
)

async function handleSaveName() {
  await accountStore.updateDisplayName(nameDraft.value)
}

async function handleDelete() {
  await accountStore.deleteAccount()
  await router.push('/')
}

watch(
  account,
  (value) => {
    if (value) nameDraft.value = value.displayName
  },
  { immediate: true },
)

useSeoMeta({
  title: 'Profile',
  description: 'Manage your on-device language practice account, lessons, and skipped words.',
})
</script>

<template>
  <section v-if="!account" class="flex max-w-xl flex-col items-start gap-4 py-8">
    <h1 class="text-4xl font-medium tracking-tight">No local profile yet</h1>
    <p class="text-base leading-relaxed text-(--ink-secondary)">
      Start onboarding to create an on-device profile and track your lessons in IndexedDB.
    </p>
    <UiButton variant="primary" to="/onboarding">
      <span>Get Started</span>
      <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
    </UiButton>
  </section>

  <div v-else class="flex flex-col gap-10">
    <header class="flex items-center gap-4 border-b border-(--border-subtle) pb-8">
      <span
        class="flex size-14 shrink-0 items-center justify-center rounded-xl bg-(--accent-primary-soft) text-xl font-medium text-(--accent-primary)"
        aria-hidden="true"
      >
        {{ initials }}
      </span>
      <div class="flex flex-col gap-0.5">
        <h1 class="text-3xl font-medium tracking-tight sm:text-4xl">
          {{ account.displayName }}
        </h1>
        <p class="text-base text-(--ink-muted)">Stored locally on this device</p>
      </div>
    </header>

    <div
      class="grid items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-12"
    >
      <aside
        class="flex flex-col gap-6 rounded-xl border border-(--border-subtle) bg-(--surface-elevated) p-6"
      >
        <form class="flex flex-col gap-4" @submit.prevent="handleSaveName">
          <div class="flex flex-col gap-1.5">
            <label :for="nameInputId" class="text-base text-(--ink-secondary)">
              Profile name
            </label>
            <input
              :id="nameInputId"
              v-model="nameDraft"
              type="text"
              maxlength="40"
              class="min-h-12 rounded-lg border border-(--border-subtle) bg-(--surface-page) px-4 text-base text-(--ink-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)"
            />
          </div>
          <UiButton variant="secondary" type="submit" button-class="w-full"
            >Save name</UiButton
          >
        </form>

        <div class="border-t border-(--border-subtle) pt-5">
          <button
            type="button"
            class="inline-flex min-h-11 items-center gap-2 text-base text-(--state-error) hover:underline"
            @click="handleDelete"
          >
            <Icon name="lucide:trash-2" class="size-4" aria-hidden="true" />
            <span>Delete local profile and progress</span>
          </button>
        </div>
      </aside>

      <div class="flex flex-col gap-10">
        <ProfileContinueLessonCard :account="account" :latest-session="latestSession" />

        <section aria-label="Skipped words" class="flex flex-col gap-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-2xl font-medium tracking-tight">Skipped words</h2>
            <span class="text-base text-(--ink-muted) tabular-nums">
              {{ skippedItems.length }} saved · {{ sessions.length }} lessons
            </span>
          </div>

          <SkippedWordList
            :items="skippedItems"
            empty-message="Words you skip while translating appear here for review."
          />
        </section>
      </div>
    </div>
  </div>
</template>
