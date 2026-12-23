<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'

import { useCourseStore } from '~/stores/practice/course'
import { useAccountStore } from '~/stores/profile/account'
import { formatPracticePath } from '~/utils/practice/route'

const STEPS = ['name', 'language', 'level', 'story'] as const
const TITLES = {
  name: 'What should we call you?',
  language: 'What do you want to practice?',
  level: 'How much do you know?',
  story: 'Which story first?',
}

const route = useRoute()
const router = useRouter()
const courseStore = useCourseStore()
const accountStore = useAccountStore()

const displayName = ref('')
const storyId = ref('')
const isSaving = shallowRef(false)

const stepIndex = computed(() => {
  const requested = Number(route.query.step) || 1
  return Math.min(Math.max(requested, 1), STEPS.length) - 1
})
const step = computed(() => STEPS[stepIndex.value] ?? 'name')
const isLastStep = computed(() => stepIndex.value === STEPS.length - 1)
const progressLabel = computed(() => `Step ${stepIndex.value + 1} of ${STEPS.length}`)
const title = computed(() => TITLES[step.value])
// Saved choices are only known in the browser, so they are not shown and then replaced.
const stepClass = computed(() =>
  courseStore.isReady || step.value === 'name' ? 'animate-appear' : 'invisible',
)
const continueLabel = computed(() => (isLastStep.value ? 'Start reading' : 'Continue'))

async function goToStep(index: number) {
  storyId.value = ''
  await router.push({ query: { step: String(index + 1) } })
}

function goForward() {
  void goToStep(stepIndex.value + 1)
}

function pickStory(id: string) {
  storyId.value = id
}

function goBack() {
  void goToStep(stepIndex.value - 1)
}

async function submitStep() {
  if (!isLastStep.value) {
    goForward()
    return
  }

  isSaving.value = true
  try {
    const name = displayName.value.trim()
    if (name) {
      await accountStore.updateAccount({ displayName: name })
    }
    const { language, course } = courseStore
    await router.push(formatPracticePath(language.code, course.level, storyId.value))
  } finally {
    isSaving.value = false
  }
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

    <div :key="step" :class="stepClass">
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
      <OnboardingLanguageStep v-else-if="step === 'language'" @picked="goForward" />
      <OnboardingLevelStep v-else-if="step === 'level'" />
      <OnboardingStoryStep v-else :selected-id="storyId" @selected="pickStory" />
    </div>

    <div class="flex items-center gap-3">
      <UiButton v-if="stepIndex > 0" @click="goBack">Back</UiButton>
      <UiButton variant="primary" type="submit" :disabled="isSaving">
        {{ continueLabel }}
      </UiButton>
    </div>
  </form>
</template>
