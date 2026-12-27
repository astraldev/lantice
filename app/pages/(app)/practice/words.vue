<script setup lang="ts">
import { sortBy, uniqBy } from 'es-toolkit'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { usePageSeo } from '~/composables/page/usePageSeo'
import { useBrowserData } from '~/composables/useBrowserData'
import { useWordsStore } from '~/practice/stores/records/words'
import { useSessionStore } from '~/practice/stores/session/session'
import { useTypingStore } from '~/practice/stores/typing'
import { useSessionText } from '~/practice/typing/useSessionText'
import { findPracticedWord } from '~/practice/word-round'
import { useSettingsStore } from '~/stores/profile/settings'
import { formatSpelling } from '~/utils/storage/profile/known-words'

definePageMeta({ layout: 'practice' })

const { language } = storeToRefs(useSettingsStore())
const wordsStore = useWordsStore()
const session = useSessionStore()
const typing = useTypingStore('session')
const { text } = storeToRefs(typing)

const {
  data: round,
  error,
  refresh,
} = useBrowserData('word-round', () => wordsStore.createRound(), { holdsFirstPage: true })

const practicedWords = computed(() =>
  (text.value?.sentences ?? []).flatMap((sentence) => findPracticedWord(sentence) ?? []),
)
/** Number of times a practiced word was typed without help. */
const typedCount = computed(
  () => practicedWords.value.filter((item) => typing.core.typedKeys.includes(item.key)).length,
)

/** The chosen language can change after the round. */
const roundLanguage = computed(() => text.value?.language ?? language.value.code)

/** Words of the round that left the list, as parts of a sentence such as `chat and pain`. */
const clearedParts = computed(() => {
  const code = roundLanguage.value
  const listed = new Set(wordsStore.words.map(formatSpelling))
  const cleared = practicedWords.value
    .map(({ text: word }) => ({ language: code, word }))
    .filter((item) => !listed.has(formatSpelling(item)))
  // A capital letter counts only when no sentence has the word without it.
  const spellings = sortBy(cleared, [
    (item) => item.word !== item.word.toLocaleLowerCase(code),
  ])
  const words = uniqBy(spellings, formatSpelling).map((item) => item.word)
  return new Intl.ListFormat('en-GB').formatToParts(words)
})
const clearedVerb = computed(() => (clearedParts.value.length === 1 ? 'is' : 'are'))

useSessionText(round)

usePageSeo({
  title: 'Words to practice',
  description: 'Type the words you missed, each in sentences from the stories.',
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
            Words you miss in a story wait here for practice.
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
        <div class="flex flex-col gap-3">
          <h2 data-view="round-result" class="text-2xl font-semibold tracking-tight">
            {{ typedCount }} of {{ text.sentences.length }} typed without help
          </h2>
          <p
            v-if="clearedParts.length > 0"
            data-view="cleared-words"
            class="text-(--ink-secondary)"
          >
            <template v-for="(part, position) in clearedParts" :key="position">
              <bdi v-if="part.type === 'element'" :lang="roundLanguage">{{ part.value }}</bdi>
              <template v-else>{{ part.value }}</template>
            </template>
            {{ clearedVerb }} off your list.
          </p>
        </div>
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
