<script setup lang="ts">
import { useOnline } from '@vueuse/core'
import { computed } from 'vue'

import { useBrowserData } from '~/composables/useBrowserData'
import { useMeaningsStore } from '~/stores/dictionary/meanings'

export interface DefinitionProps {
  /** Word to look up. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
}

const props = defineProps<DefinitionProps>()

const meanings = useMeaningsStore()

const { data, status, refresh } = useBrowserData(
  () => `meaning:${props.language}:${props.word}`,
  () => meanings.fetchMeanings(props.word, props.language),
)

const isOnline = useOnline()

const isLoading = computed(() => status.value === 'pending' || status.value === 'idle')
const entries = computed(() =>
  (data.value ?? []).map((entry) => ({
    ...entry,
    isBaseForm: entry.word.toLocaleLowerCase() !== props.word.toLocaleLowerCase(),
  })),
)
</script>

<template>
  <div class="flex flex-col gap-5" aria-live="polite">
    <p v-if="isLoading" class="text-(--ink-secondary)">Looking it up…</p>

    <div v-else-if="status === 'error'" class="flex flex-col items-start gap-3">
      <p v-if="isOnline">
        Meanings are not available right now. Wait a minute, then try again.
      </p>
      <p v-else>Looking up a word needs a connection. Go online, then try again.</p>
      <UiButton data-action="retry-meaning" @click="refresh()">Try again</UiButton>
    </div>

    <p v-else-if="!entries[0]" class="text-(--ink-secondary)">
      No entry for this word. Check the spelling, or try its basic form.
    </p>

    <template v-else>
      <section v-for="(entry, index) in entries" :key="index" class="flex flex-col gap-1.5">
        <h3 class="text-(--ink-secondary)">
          {{ entry.partOfSpeech }}
          <template v-if="entry.isBaseForm">
            from
            <bdi class="font-medium text-(--ink-primary)" :lang="language">{{
              entry.word
            }}</bdi>
          </template>
        </h3>
        <ul class="flex list-disc flex-col gap-1 pl-5 leading-relaxed">
          <li v-for="definition in entry.definitions" :key="definition">{{ definition }}</li>
        </ul>
      </section>
      <p
        class="text-(--ink-secondary) [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-(--ink-primary)"
      >
        From
        <a :href="entries[0].sourceUrl" target="_blank" rel="noopener noreferrer"
          >Wiktionary</a
        >
        (CC BY-SA 4.0) through
        <a href="https://freedictionaryapi.com" target="_blank" rel="noopener noreferrer"
          >FreeDictionaryAPI.com</a
        >
      </p>
    </template>
  </div>
</template>
