<script setup lang="ts">
import { computed, toRef } from 'vue'
import type { DictionaryResult } from '~~/shared/types/dictionary'

export interface DefinitionProps {
  /** Word to look up. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
}

const props = defineProps<DefinitionProps>()

const { data, status, refresh } = useFetch<DictionaryResult>(
  () => `/api/dictionary/${props.language}`,
  { query: { word: toRef(props, 'word') }, server: false },
)

const isLoading = computed(() => status.value === 'pending' || status.value === 'idle')
const entries = computed(() =>
  (data.value?.entries ?? []).map((entry) => ({
    ...entry,
    isBaseForm: entry.word.toLocaleLowerCase() !== props.word.toLocaleLowerCase(),
  })),
)

function retry() {
  void refresh()
}
</script>

<template>
  <div class="flex flex-col gap-5" aria-live="polite">
    <p v-if="isLoading" class="text-(--ink-secondary)">Looking it up…</p>

    <div v-else-if="status === 'error'" class="flex flex-col items-start gap-3">
      <p>Meanings are not available right now. Wait a minute, then try again.</p>
      <UiButton @click="retry">Try again</UiButton>
    </div>

    <p v-else-if="!data || entries.length === 0" class="text-(--ink-secondary)">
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
      <a
        :href="data.sourceUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="self-start text-(--ink-secondary) underline underline-offset-4 hover:text-(--ink-primary)"
      >
        From Wiktionary, CC BY-SA
      </a>
    </template>
  </div>
</template>
