<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, ref, useId, watch } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { WordIndexEntry } from '~~/shared/types/corpus'

import { useWordIndex } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'
import { findSupportedLanguage } from '~/utils/practice/route'

const LANGUAGE_OPTIONS = SUPPORTED_LANGUAGES.map((entry) => ({
  value: entry.code,
  label: entry.name,
}))
const MAX_MATCHES = 100

const letterVariants = cva(
  'min-h-11 min-w-11 cursor-pointer rounded-lg px-2 transition-colors',
  {
    variants: {
      selected: {
        true: 'bg-(--accent-primary-soft) text-(--accent-primary)',
        false: 'text-(--ink-secondary) hover:text-(--ink-primary)',
      },
    },
  },
)
const wordVariants = cva(
  'min-h-11 w-full cursor-pointer rounded-lg px-3 text-start transition-colors',
  {
    variants: {
      selected: {
        true: 'bg-(--accent-primary-soft) text-(--accent-primary)',
        false: 'hover:bg-(--surface-subtle)',
      },
    },
  },
)

const route = useRoute()
const courseStore = useCourseStore()
const languageId = useId()
const wordId = useId()

// A link to a word opens its own language, until another one is picked here.
const linkedLanguage = ref(findSupportedLanguage(readQuery('lang'))?.code)
const language = computed({
  get: () => linkedLanguage.value ?? courseStore.language.code,
  set(code) {
    linkedLanguage.value = undefined
    courseStore.course.language = code
  },
})
const pickedLetter = ref('')
const search = ref('')
const pickedWord = ref(readQuery('word'))

const { data: index, status } = useWordIndex(language)

const direction = computed(() => findSupportedLanguage(language.value)?.dir ?? 'ltr')
const pickedEntry = computed(() => {
  const lowercase = pickedWord.value.toLocaleLowerCase(language.value)
  return (
    index.value.words.find((entry) => entry.word === pickedWord.value) ??
    index.value.words.find(
      (entry) => entry.word.toLocaleLowerCase(language.value) === lowercase,
    )
  )
})
const shownWord = computed(() => pickedEntry.value?.word ?? pickedWord.value)
const letters = computed(() => [...new Set(index.value.words.map((entry) => entry.letter))])
const activeLetter = computed(() =>
  letters.value.includes(pickedLetter.value)
    ? pickedLetter.value
    : (pickedEntry.value?.letter ?? letters.value[0]),
)
const query = computed(() => fold(search.value.trim()))
const matches = computed(() => {
  if (!query.value) {
    return index.value.words.filter((entry) => entry.letter === activeLetter.value)
  }
  return index.value.words
    .filter((entry) => fold(entry.word).startsWith(query.value))
    .slice(0, MAX_MATCHES)
})
const letterItems = computed(() =>
  letters.value.map((letter) => {
    const isSelected = !query.value && letter === activeLetter.value
    return { letter, isSelected, buttonClass: letterVariants({ selected: isSelected }) }
  }),
)
const wordItems = computed(() =>
  matches.value.map((entry: WordIndexEntry) => {
    const isSelected = entry.word === shownWord.value
    return {
      word: entry.word,
      isSelected,
      buttonClass: wordVariants({ selected: isSelected }),
    }
  }),
)
const examples = computed(() => {
  return (pickedEntry.value?.examples ?? []).flatMap(
    (position) => index.value.sentences[position] ?? [],
  )
})
const isLoading = computed(
  () => !courseStore.isReady || status.value === 'idle' || status.value === 'pending',
)
const languageClass = computed(() =>
  courseStore.isReady || linkedLanguage.value ? '' : 'invisible',
)

function readQuery(name: string): string {
  const value = route.query[name]
  return typeof value === 'string' ? value : ''
}

function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase()
}

function pickLetter(letter: string) {
  pickedLetter.value = letter
  search.value = ''
}

function pickWord(word: string) {
  pickedWord.value = word
}

function lookUpSearch() {
  const word = search.value.trim()
  if (word) {
    pickWord(matches.value.find((entry) => fold(entry.word) === query.value)?.word ?? word)
  }
}

watch(language, () => {
  pickedLetter.value = ''
  search.value = ''
  pickedWord.value = ''
})

useSeoMeta({
  title: 'Dictionary',
  description: 'Browse story words from A to Z and read what they mean in English.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Dictionary" lead="Every word from the stories, with examples." />

    <form class="flex flex-wrap gap-3" role="search" @submit.prevent="lookUpSearch">
      <div class="flex flex-col gap-1.5 max-sm:w-full">
        <label :for="languageId">Language</label>
        <UiSelect
          :id="languageId"
          :class="languageClass"
          v-model="language"
          :options="LANGUAGE_OPTIONS"
        />
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <label :for="wordId">Word</label>
        <input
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

    <div
      role="group"
      aria-label="Letters"
      class="-mx-2 flex min-h-22 flex-wrap content-start"
      :dir="direction"
    >
      <button
        v-for="item in letterItems"
        :key="item.letter"
        type="button"
        :lang="language"
        :aria-pressed="item.isSelected"
        :class="item.buttonClass"
        @click="pickLetter(item.letter)"
      >
        {{ item.letter }}
      </button>
    </div>

    <div class="grid min-h-dvh content-start items-start gap-8 md:grid-cols-2">
      <section
        aria-label="Meaning"
        class="flex flex-col gap-5 panel p-5 sm:p-6 md:sticky md:top-8 md:order-2"
      >
        <template v-if="pickedWord && !isLoading">
          <h2 class="text-2xl font-semibold tracking-tight" :lang="language" :dir="direction">
            {{ shownWord }}
          </h2>
          <DictionaryDefinition :word="shownWord" :language="language" />
          <div
            v-if="examples.length > 0"
            class="flex flex-col gap-6 border-t border-(--border-subtle) pt-5"
          >
            <h3 class="text-(--ink-secondary)">In a story</h3>
            <div v-for="example in examples" :key="example.target" class="flex flex-col gap-3">
              <p :lang="language" :dir="direction">{{ example.target }}</p>
              <p class="text-(--ink-secondary) italic">{{ example.source }}</p>
            </div>
          </div>
        </template>
        <p v-else class="text-(--ink-secondary)">Pick a word to see what it means.</p>
      </section>

      <p v-if="isLoading" class="text-(--ink-secondary)" role="status">Loading words…</p>
      <p v-else-if="status === 'error'" role="alert">
        The word list did not load. Check your connection and reload the page.
      </p>
      <div v-else-if="wordItems.length === 0" class="flex flex-col items-start gap-3">
        <p>No story uses this word.</p>
        <UiButton @click="lookUpSearch">Look it up anyway</UiButton>
      </div>
      <ul v-else aria-label="Words" class="-mx-3 grid grid-cols-2" :dir="direction">
        <li v-for="item in wordItems" :key="item.word">
          <button
            type="button"
            :lang="language"
            :aria-pressed="item.isSelected"
            :class="item.buttonClass"
            @click="pickWord(item.word)"
          >
            {{ item.word }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
