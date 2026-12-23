<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import type { CefrLevel } from '~~/shared/types/corpus'

import { useAccountStore } from '~/stores/account'
import { findSupportedLanguage, formatPracticePath } from '~/utils/practiceRoute'

const STEPS = ['name', 'language', 'level', 'story'] as const

const route = useRoute()
const router = useRouter()
const accountStore = useAccountStore()

const displayName = ref('')
const pickedCode = ref('')
const storyId = ref('')
const isSaving = shallowRef(false)

const linkedCode = computed(() =>
  typeof route.query.lang === 'string' ? route.query.lang : '',
)
const language = computed(() => findSupportedLanguage(pickedCode.value || linkedCode.value))
const level = ref<CefrLevel>(readSavedLevel())
const stepIndex = computed(() => {
  const requested = Math.max(Number(route.query.step) || 1, 1) - 1
  return Math.min(requested, language.value ? STEPS.length - 1 : STEPS.indexOf('language'))
})
const step = computed(() => STEPS[stepIndex.value])
const isLastStep = computed(() => stepIndex.value === STEPS.length - 1)
const progressLabel = computed(() => `Step ${stepIndex.value + 1} of ${STEPS.length}`)
const title = computed(() => {
  if (step.value === 'name') return 'What should we call you?'
  if (step.value === 'language') return 'What do you want to practice?'
  if (step.value === 'story') return 'Which story first?'
  return `How much ${language.value?.name ?? ''} do you know?`
})
const continueLabel = computed(() => (isLastStep.value ? 'Start reading' : 'Continue'))
const canContinue = computed(
  () => !isSaving.value && (step.value === 'name' || Boolean(language.value)),
)

async function goToStep(index: number) {
  await router.push({ query: { ...route.query, step: String(index + 1) } })
}

async function pickLanguage(code: string) {
  pickedCode.value = code
  storyId.value = ''
  await goToStep(stepIndex.value + 1)
}

function pickLevel(value: CefrLevel) {
  level.value = value
  storyId.value = ''
}

function pickStory(id: string) {
  storyId.value = id
}

function goBack() {
  void goToStep(stepIndex.value - 1)
}

async function submitStep() {
  if (!canContinue.value) return
  if (!isLastStep.value) {
    await goToStep(stepIndex.value + 1)
    return
  }
  if (!language.value) return

  isSaving.value = true
  try {
    await accountStore.saveAccount({
      displayName: displayName.value.trim() || accountStore.account?.displayName,
      targetLanguage: language.value.code,
      cefrLevel: level.value,
    })
    await router.push(
      formatPracticePath(language.value.code, level.value, storyId.value || undefined),
    )
  } finally {
    isSaving.value = false
  }
}

function readSavedLevel(): CefrLevel {
  const account = accountStore.account
  return account && account.targetLanguage === linkedCode.value ? account.cefrLevel : 'A1'
}

useSeoMeta({
  title: 'Get started',
  description: 'Choose a language and level, then start reading.',
})
</script>

<template>
  <form class="flex flex-col gap-8" @submit.prevent="submitStep">
    <SitePageHeader :title="title" />

    <div class="flex items-center gap-4">
      <progress
        :value="stepIndex + 1"
        :max="STEPS.length"
        aria-hidden="true"
        class="story-progress h-1.5 flex-1"
      />
      <p class="text-sm text-(--ink-secondary) tabular-nums" role="status">
        {{ progressLabel }}
      </p>
    </div>

    <div :key="step" class="animate-appear">
      <input
        v-if="step === 'name'"
        v-model="displayName"
        type="text"
        maxlength="40"
        autocomplete="given-name"
        aria-label="Your name"
        placeholder="Your name (optional)"
        autofocus
        class="field w-full px-4 sm:max-w-md"
      />
      <OnboardingLanguageStep
        v-else-if="step === 'language'"
        :selected-code="language?.code ?? ''"
        @selected="pickLanguage"
      />
      <OnboardingLevelStep
        v-else-if="language && step === 'level'"
        :language="language"
        :selected-level="level"
        @selected="pickLevel"
      />
      <OnboardingStoryStep
        v-else-if="language"
        :language="language.code"
        :level="level"
        :selected-id="storyId"
        @selected="pickStory"
      />
    </div>

    <div class="flex items-center gap-3">
      <UiButton v-if="stepIndex > 0" @click="goBack">Back</UiButton>
      <UiButton variant="primary" type="submit" :disabled="!canContinue">
        {{ continueLabel }}
      </UiButton>
    </div>
  </form>
</template>
