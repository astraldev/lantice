<script setup lang="ts">
import { useMounted, useOnline } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

import type { CorpusLanguage } from '#shared/types/corpus'
import { useCorpusCatalog } from '~/composables/corpus/useCorpusCatalog'
import { useOfflineStories } from '~/composables/corpus/useOfflineStories'
import { useAppVersion } from '~/composables/useAppVersion'
import { findSupportedLanguage } from '~/utils/languages'

const VERBS = { missing: 'Download', saving: 'Saving', saved: 'Remove' }

const megabytes = new Intl.NumberFormat('en-GB', {
  style: 'unit',
  unit: 'megabyte',
  maximumFractionDigits: 1,
})

const { languages, error } = useCorpusCatalog()
const {
  savedStories,
  savingLanguageCodes,
  isWorkerOutdated,
  loadSavedStories,
  saveLanguage,
  removeLanguage,
} = useOfflineStories()
const { hasUpdate, update } = useAppVersion()
const isOnline = useOnline()
const isMounted = useMounted()
const isSupported = computed(() => isMounted.value && 'serviceWorker' in navigator)

const isOpen = shallowRef(false)
const rows = computed(() => languages.value.map(describe))

const needsReload = computed(() => isWorkerOutdated.value && hasUpdate.value)
const notReadyText = computed(() => {
  if (needsReload.value) {
    return 'Offline stories need the new version of Lantice. It is ready.'
  }
  const reason = isWorkerOutdated.value
    ? 'Downloading a new version of Lantice, which offline stories need.'
    : 'Getting offline stories ready.'
  return `${reason} If this takes long, close Lantice and open it again.`
})

function describe(language: CorpusLanguage) {
  const { code, storyCount, byteCount } = language
  const name = findSupportedLanguage(code)?.name ?? code
  const savedCount = savedStories.value?.[code]?.savedCount ?? 0

  let state: keyof typeof VERBS = savedCount < storyCount ? 'missing' : 'saved'
  if (savingLanguageCodes.value.includes(code)) {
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
    void saveLanguage(language)
  } else if (state === 'saved') {
    void removeLanguage(language.code)
  }
}

// Asks before the dialog opens, so its rows show the right state from the start. Asks again when it
// opens, because reading a story saves it too.
watch(
  [isSupported, isOpen],
  () => {
    if (isSupported.value) {
      loadSavedStories().catch(() => {})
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
      description="Your current level is always saved. Word meanings still need a connection."
    >
      <template #trigger>
        <UiButton data-action="open-offline-stories">Choose</UiButton>
      </template>
      <p v-if="error" role="alert">
        The languages did not load. Check your connection and reload the page.
      </p>
      <div
        v-else-if="!savedStories"
        data-view="offline-not-ready"
        class="flex flex-col items-start gap-4"
        role="status"
      >
        <p>{{ notReadyText }}</p>
        <UiButton v-if="needsReload" data-action="reload-app" @click="update">Reload</UiButton>
      </div>
      <ul v-else class="flex flex-col gap-2">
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
