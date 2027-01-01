<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, shallowRef, useId, useTemplateRef } from 'vue'

import { useWordBrowser } from '~/composables/corpus/useWordBrowser'
import { useAnimatedHeight } from '~/composables/page/useAnimatedHeight'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { useSettingsStore } from '~/stores/profile/settings'
import { LANGUAGE_OPTIONS } from '~/utils/languages'

definePageMeta({ hasLanguageControl: true })

const settings = useSettingsStore()
const {
  language,
  direction,
  isLoading,
  hasFailed,
  search,
  letters,
  activeLetter,
  words,
  canLookUpSearch,
  shownWord,
  previousWord,
  nextWord,
  examples,
  pickLetter,
  pickWord,
  pickSearch,
} = useWordBrowser()

const isNarrow = useMediaQuery('(width < 48rem)')

useAnimatedHeight(useTemplateRef('letterFrame'))
useAnimatedHeight(useTemplateRef('wordFrame'))

const languageId = useId()
const wordId = useId()

const isEntryClosed = shallowRef(false)

const languageClass = computed(() => (settings.isCourseReady ? '' : 'invisible'))
const steps = computed(() => [
  { action: 'previous-word', label: 'Previous', word: previousWord.value ?? '' },
  { action: 'next-word', label: 'Next', word: nextWord.value ?? '' },
])
const isEntryOpen = computed({
  get: () =>
    isNarrow.value && shownWord.value !== '' && !isLoading.value && !isEntryClosed.value,
  set: (isOpen) => {
    isEntryClosed.value = !isOpen
  },
})

function openWord(word: string) {
  pickWord(word)
  isEntryClosed.value = false
}

function openSearch() {
  pickSearch()
  isEntryClosed.value = false
}

usePageSeo({
  title: 'Dictionary',
  description: 'Look up any word from the stories, and read what it means in English.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Dictionary" lead="Every word from the stories, with examples." />

    <form class="flex flex-wrap gap-3" role="search" @submit.prevent="openSearch">
      <div class="flex flex-col gap-1.5 max-sm:w-full">
        <label :for="languageId">Language</label>
        <UiSelect
          data-action="choose-dictionary-language"
          :id="languageId"
          v-model="language"
          :class="languageClass"
          :options="LANGUAGE_OPTIONS"
        />
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <label :for="wordId">Word</label>
        <input
          data-action="search-word"
          :id="wordId"
          v-model="search"
          type="search"
          enterkeyhint="search"
          maxlength="60"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          dir="auto"
          :lang="language"
          class="field w-full px-4"
        />
      </div>
    </form>

    <div>
      <div ref="letterFrame">
        <UiSkeleton
          v-if="isLoading"
          :count="5"
          shape-class="size-11 rounded-xl border-2 border-transparent bg-clip-padding"
          class="-mx-2 flex flex-wrap"
        />
        <DictionaryLetterPicker
          v-else
          :letters="letters"
          :selected="activeLetter"
          :lang="language"
          :dir="direction"
          @picked="pickLetter"
        />
      </div>
    </div>

    <div class="grid min-h-svh content-start items-start gap-8 md:grid-cols-2">
      <section
        data-view="meaning"
        aria-label="Meaning"
        class="flex flex-col gap-5 max-md:hidden md:sticky md:top-8 md:order-2"
      >
        <template v-if="shownWord && !isLoading">
          <h2 class="text-2xl font-semibold tracking-tight" :lang="language" :dir="direction">
            {{ shownWord }}
          </h2>
          <DictionaryEntry :word="shownWord" :language="language" :examples="examples" />
        </template>
        <p v-else class="text-(--ink-secondary)">Pick a word to see what it means.</p>
      </section>

      <div>
        <div ref="wordFrame">
          <UiSkeleton
            v-if="isLoading"
            :count="2"
            shape-class="my-3.5 h-4 w-32 rounded-full"
            class="flex flex-col"
          />
          <p v-else-if="hasFailed" role="alert">
            The word list did not load. Check your connection and reload the page.
          </p>
          <div v-else class="flex flex-col gap-6">
            <div v-if="canLookUpSearch" class="flex flex-col items-start gap-3">
              <p>No story uses this word.</p>
              <UiButton data-action="look-up-anyway" @click="openSearch"
                >Look it up anyway</UiButton
              >
            </div>
            <DictionaryWordList
              v-if="words.length > 0"
              :words="words"
              :selected="shownWord"
              :lang="language"
              :dir="direction"
              @picked="openWord"
            />
          </div>
        </div>
      </div>
    </div>

    <DictionaryWordDialog
      v-model:open="isEntryOpen"
      :word="shownWord"
      :language="language"
      :examples="examples"
    >
      <div class="flex gap-3">
        <UiButton
          v-for="step in steps"
          :key="step.action"
          :data-action="step.action"
          button-class="flex-1"
          :disabled="!step.word"
          @click="openWord(step.word)"
        >
          {{ step.label }}
        </UiButton>
      </div>
    </DictionaryWordDialog>
  </div>
</template>
