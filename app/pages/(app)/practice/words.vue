<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { usePageSeo } from '~/composables/page/usePageSeo'
import { useBrowserData } from '~/composables/useBrowserData'
import { useWordsStore } from '~/practice/stores/records/words'
import { useBehaviorStore } from '~/practice/stores/session/behavior'
import { useSessionStore } from '~/practice/stores/session/session'
import { useTypingStore } from '~/practice/stores/typing'
import { useSessionText } from '~/practice/typing/useSessionText'
import { useSettingsStore } from '~/stores/profile/settings'

definePageMeta({ layout: 'practice' })

const { language } = storeToRefs(useSettingsStore())
const wordsStore = useWordsStore()
const behavior = useBehaviorStore()
const session = useSessionStore()
const typing = useTypingStore('session')
const { text } = storeToRefs(typing)

const {
  data: round,
  error,
  refresh,
} = useBrowserData('word-round', () => wordsStore.createRound(), { holdsFirstPage: true })

useSessionText(round)

usePageSeo({
  title: 'Words to practice',
  description:
    'Type the words you skipped or needed a lot of help with, each in a sentence from a story.',
})
</script>

<template>
  <PracticeScreen :is-typing="session.isTyping">
    <template #header>
      <SiteHeader v-if="session.stage === 'finished'" />
      <PracticeHeader
        v-else
        title="Words to practice"
        :level-label="language.name"
        close-path="/profile"
      />
    </template>

    <template #default>
      <p v-if="error" data-view="words-error" role="alert">
        The words did not load. Check your connection and reload the page.
      </p>

      <p v-else-if="!text" class="text-(--ink-secondary)" role="status">Opening your words…</p>

      <section
        v-else-if="text.sentences.length === 0"
        data-view="no-words"
        class="my-auto flex flex-col items-start gap-8 py-8"
      >
        <div class="flex flex-col gap-3">
          <h2 class="text-2xl font-semibold tracking-tight">No words to practice</h2>
          <p class="text-(--ink-secondary)">
            Words you skip or need a lot of help with show up here.
          </p>
        </div>
        <UiButton data-action="back-to-stories" variant="primary" to="/practice"
          >Pick a story</UiButton
        >
      </section>

      <section
        v-else-if="session.stage === 'finished'"
        data-view="words-summary"
        aria-label="Round finished"
        class="my-auto flex flex-col items-start gap-8 py-8"
      >
        <h2 class="text-2xl font-semibold tracking-tight">
          {{ behavior.typedWords.length }} of {{ text.sentences.length }} typed without help
        </h2>
        <div class="flex flex-wrap gap-3">
          <UiButton
            data-action="practice-more-words"
            variant="primary"
            @click="() => refresh()"
            >Practice more</UiButton
          >
          <UiButton data-action="back-to-profile" to="/profile">Done</UiButton>
        </div>
      </section>

      <PracticeTypingStage v-else :text="text" />
    </template>

    <template #overlays>
      <SiteUpdateToast v-if="session.stage === 'finished'" />
    </template>
  </PracticeScreen>
</template>
