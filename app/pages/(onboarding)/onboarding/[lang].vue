<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { CEFR_LEVELS } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

import { useAccountStore } from '~/stores/account'
import { findSupportedLanguage, formatPracticePath } from '~/utils/practiceRoute'

definePageMeta({
  layout: 'onboarding',
  validate(route) {
    const param = typeof route.params.lang === 'string' ? route.params.lang : ''
    const match = findSupportedLanguage(param)
    return Boolean(match && match.available)
  },
})

const route = useRoute()
const router = useRouter()
const accountStore = useAccountStore()

const languageCode = typeof route.params.lang === 'string' ? route.params.lang : 'fr'
const language = findSupportedLanguage(languageCode)

if (!language) {
  throw createError({ statusCode: 404, statusMessage: 'Language not available' })
}

const defaultLevel = CEFR_LEVELS.find((entry) => entry.available)?.code ?? ''
const selectedLevel = ref<CefrLevel | ''>(defaultLevel)
const displayName = ref('')
const isSaving = shallowRef(false)

const canSubmit = computed(() => !isSaving.value && selectedLevel.value !== '')

function pickLevel(level: CefrLevel) {
  selectedLevel.value = level
}

async function startPractice() {
  if (!canSubmit.value || !selectedLevel.value || !language) return
  isSaving.value = true
  try {
    await accountStore.saveAccount({
      displayName: displayName.value || accountStore.account?.displayName,
      targetLanguage: language.code,
      cefrLevel: selectedLevel.value,
    })
    await router.push(formatPracticePath(language.code, selectedLevel.value))
  } finally {
    isSaving.value = false
  }
}

useSeoMeta({
  title: `${language.name} level · Onboarding`,
  description: `Pick your ${language.name} CEFR level and start practicing.`,
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <OnboardingProgress :current-step="2" />
    <OnboardingLevelStep
      v-if="language"
      v-model:display-name="displayName"
      :language="language"
      :levels="CEFR_LEVELS"
      :selected-level="selectedLevel"
      :can-submit="canSubmit"
      @selected="pickLevel"
      @submitted="startPractice"
    />
  </div>
</template>
