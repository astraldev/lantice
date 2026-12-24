<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed, shallowRef, useId, useTemplateRef } from 'vue'

import { useAnimatedHeight } from '~/composables/useAnimatedHeight'
import { usePageSeo } from '~/composables/usePageSeo'
import { useWordBrowser } from '~/composables/useWordBrowser'
import { LANGUAGE_OPTIONS } from '~/utils/practice/language-options'

const {
  language,
  direction,
  isLanguageKnown,
  isLoading,
  hasFailed,
  search,
  letters,
  activeLetter,
  words,
  canLookUpSearch,
  shownWord,
  examples,
  pickLetter,
  pickWord,
  pickSearch,
} = useWordBrowser()

// Below the two-column layout the meaning opens over the list, so it shows wherever the word is.
const isNarrow = useMediaQuery('(width < 48rem)')
// The letters and the words grow into place from their placeholders.
useAnimatedHeight(useTemplateRef('letterFrame'))
useAnimatedHeight(useTemplateRef('wordFrame'))

const languageId = useId()
const wordId = useId()
/** The dialog stays closed after it is closed, until another word is picked. */
const isEntryClosed = shallowRef(false)

const languageClass = computed(() => (isLanguageKnown.value ? '' : 'invisible'))
const isEntryOpen = computed({
  get: () =>
    isNarrow.value && shownWord.value !== '' && !isLoading.value && !isEntryClosed.value,
  set: (isOpen) => {
    isEntryClosed.value = !isOpen
  },
})
const shownPosition = computed(() => words.value.indexOf(shownWord.value))
const previousWord = computed(() => words.value[shownPosition.value - 1])
const nextWord = computed(() =>
  shownPosition.value < 0 ? undefined : words.value[shownPosition.value + 1],
)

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

    <div class="grid min-h-dvh content-start items-start gap-8 md:grid-cols-2">
      <section
        data-view="meaning"
        aria-label="Meaning"
        class="flex flex-col gap-5 max-md:hidden md:sticky md:top-8 md:order-2"
      >
        <template v-if="shownWord && !isLoading">
          <h2 class="text-2xl font-semibold tracking-tight" :lang="language" :dir="direction">
            {{ shownWord }}
          </h2>
          <DictionaryEntry
            :word="shownWord"
            :language="language"
            :dir="direction"
            :examples="examples"
          />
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

    <DictionaryEntryDialog
      v-model:open="isEntryOpen"
      :word="shownWord"
      :language="language"
      :dir="direction"
      :examples="examples"
      :previous-word="previousWord"
      :next-word="nextWord"
      @picked="openWord"
    />
  </div>
</template>
