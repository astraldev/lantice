<script setup lang="ts">
import { computed, useId } from 'vue'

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

const languageId = useId()
const wordId = useId()
const languageClass = computed(() => (isLanguageKnown.value ? '' : 'invisible'))

usePageSeo({
  title: 'Dictionary',
  description: 'Look up any word from the stories, and read what it means in English.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Dictionary" lead="Every word from the stories, with examples." />

    <form class="flex flex-wrap gap-3" role="search" @submit.prevent="pickSearch">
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

    <DictionaryLetterPicker
      :letters="letters"
      :selected="activeLetter"
      :lang="language"
      :dir="direction"
      @picked="pickLetter"
    />

    <div class="grid min-h-dvh content-start items-start gap-8 md:grid-cols-2">
      <section
        data-view="meaning"
        aria-label="Meaning"
        class="flex flex-col gap-5 md:sticky md:top-8 md:order-2"
      >
        <template v-if="shownWord && !isLoading">
          <h2 class="text-2xl font-semibold tracking-tight" :lang="language" :dir="direction">
            {{ shownWord }}
          </h2>
          <DictionaryDefinition :word="shownWord" :language="language" />
          <div v-if="examples.length > 0" class="divider flex flex-col gap-6">
            <h3 class="text-(--ink-secondary)">In a story</h3>
            <div v-for="example in examples" :key="example.target" class="flex flex-col gap-3">
              <p :lang="language" :dir="direction">{{ example.target }}</p>
              <p class="text-(--ink-secondary) italic">{{ example.source }}</p>
            </div>
          </div>
        </template>
        <p v-else class="text-(--ink-secondary)">Pick a word to see what it means.</p>
      </section>

      <UiSkeleton
        v-if="isLoading"
        :count="16"
        shape-class="h-8 rounded-xl"
        class="grid grid-cols-2 gap-3"
      />
      <p v-else-if="hasFailed" role="alert">
        The word list did not load. Check your connection and reload the page.
      </p>
      <div v-else class="flex flex-col gap-6">
        <div v-if="canLookUpSearch" class="flex flex-col items-start gap-3">
          <p>No story uses this word.</p>
          <UiButton data-action="look-up-anyway" @click="pickSearch"
            >Look it up anyway</UiButton
          >
        </div>
        <DictionaryWordList
          v-if="words.length > 0"
          :words="words"
          :selected="shownWord"
          :lang="language"
          :dir="direction"
          @picked="pickWord"
        />
      </div>
    </div>
  </div>
</template>
