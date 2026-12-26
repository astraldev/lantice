<script setup lang="ts">
import { useMounted, useOnline } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

import type { CorpusLanguage } from '#shared/types/corpus'
import { useCorpusManifest } from '~/composables/corpus/useCorpusManifest'
import { useSavedLanguagesStore } from '~/stores/saved-languages'
import { findSupportedLanguage } from '~/utils/languages'

const VERBS = { missing: 'Download', saving: 'Saving', saved: 'Remove' }

const megabytes = new Intl.NumberFormat('en-GB', {
  style: 'unit',
  unit: 'megabyte',
  maximumFractionDigits: 1,
})

const { data: manifest } = useCorpusManifest()
const savedLanguages = useSavedLanguagesStore()
const isOnline = useOnline()
const isMounted = useMounted()
const isSupported = computed(() => isMounted.value && 'serviceWorker' in navigator)

const isOpen = shallowRef(false)
const rows = computed(() => manifest.value.languages.map(describe))

function describe(language: CorpusLanguage) {
  const { code, storyCount, byteCount } = language
  const name = findSupportedLanguage(code)?.name ?? code
  const savedCount = savedLanguages.savedCounts[code] ?? 0

  let state: keyof typeof VERBS = savedCount < storyCount ? 'missing' : 'saved'
  if (savedLanguages.savingCodes.has(code)) {
    state = 'saving'
  }

  let text = isOnline.value
    ? `${storyCount} stories, ${megabytes.format(byteCount / 1e6)}`
    : 'Needs a connection'
  if (state === 'saving') {
    text = `Saving ${savedCount} of ${storyCount}`
  } else if (state === 'saved') {
    text = `${storyCount} stories saved`
  } else if (savedCount > 0) {
    text = `${savedCount} of ${storyCount} stories saved`
  }

  return {
    language,
    name,
    state,
    text,
    label: `${VERBS[state]} ${name}`,
    percent: (savedCount / storyCount) * 100,
  }
}

function press({ state, language }: (typeof rows.value)[number]) {
  if (state === 'missing') {
    void savedLanguages.save(language)
  } else if (state === 'saved') {
    void savedLanguages.remove(language)
  }
}

// Counts before the dialog opens, so its rows show the right state from the start. Counts again
// when it opens, because the app saves the chosen level by itself.
watch(
  [isSupported, isOpen],
  () => {
    if (isSupported.value) {
      manifest.value.languages.forEach(savedLanguages.count)
    }
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="isSupported" class="flex w-full items-center justify-between gap-4">
    <p class="flex flex-col gap-0.5">
      <span class="font-medium">Offline stories</span>
      <span class="text-(--ink-secondary)">Practice a language without a connection</span>
    </p>
    <UiDialog
      v-model:open="isOpen"
      title="Offline stories"
      description="Download every story of a language. Your current level is always saved, and word meanings still need a connection."
    >
      <template #trigger>
        <UiButton data-action="open-offline-stories">Choose</UiButton>
      </template>
      <ul class="flex flex-col gap-4">
        <li
          v-for="row in rows"
          :key="row.language.code"
          class="flex items-center justify-between gap-4"
        >
          <p class="flex flex-col gap-0.5">
            <span class="font-medium">{{ row.name }}</span>
            <span class="text-(--ink-secondary) tabular-nums">{{ row.text }}</span>
          </p>
          <UiButton
            data-action="save-language"
            :data-value="row.language.code"
            :data-state="row.state"
            variant="icon"
            :disabled="!isOnline"
            :aria-label="row.label"
            button-class="size-11 shrink-0 bg-(--surface-subtle) text-(--ink-primary)"
            @click="press(row)"
          >
            <UiProgressRing v-if="row.state === 'saving'" :percent="row.percent" />
            <Icon v-else-if="row.state === 'saved'" name="lucide:trash-2" class="size-5" />
            <Icon v-else name="lucide:download" class="size-5" />
          </UiButton>
        </li>
      </ul>
    </UiDialog>
  </div>
</template>
