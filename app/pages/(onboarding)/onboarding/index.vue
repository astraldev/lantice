<script setup lang="ts">
import { until } from '@vueuse/core'
import { clamp } from 'es-toolkit'
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { formatPracticePath } from '~/practice/route'
import { useAccountStore } from '~/stores/profile/account'
import { useSettingsStore } from '~/stores/profile/settings'
import { bringIn, fadeOut } from '~/utils/page-motion'

const STEPS = ['details', 'language', 'level', 'kind', 'practice'] as const
const TITLES = {
  details: 'Tell us about you',
  language: 'What do you want to practice?',
  level: 'How much do you know?',
  kind: 'How do you want to practice?',
  story: 'Which story first?',
  custom: 'Set up your practice',
  chosen: 'Set up your story',
}

const { isReady: isStepKnown, readQuery } = usePageQuery()
const router = useRouter()
const settings = useSettingsStore()
const accountStore = useAccountStore()
// Loads the stories early, so they are there when the last step opens.
const { status: storiesStatus } = useCorpusLevel(() => settings.course)

const name = ref('')
const place = ref('')
const ageRange = ref('')
const storyId = ref('')
const isSaving = shallowRef(false)
const formRef = useTemplateRef('form')
const leaving = shallowRef<ReturnType<typeof fadeOut>>()

const requestedStep = computed(() => Number(readQuery('step')))
const stepIndex = computed(() => {
  const requested = requestedStep.value || (accountStore.hasSavedDetails ? 2 : 1)
  return clamp(requested, 1, STEPS.length) - 1
})
/** Story picked on the Stories page, which opens the last step for it. */
const chosenStoryId = computed(() => readQuery('story') ?? '')
const practiceView = computed(() => (chosenStoryId.value ? 'chosen' : settings.practice.kind))
const step = computed(() => STEPS[stepIndex.value] ?? 'details')
const isLastStep = computed(() => stepIndex.value === STEPS.length - 1)

const progressLabel = computed(() => `Step ${stepIndex.value + 1} of ${STEPS.length}`)
const title = computed(
  () => TITLES[step.value === 'practice' ? practiceView.value : step.value],
)

// The page is built without the saved choices. Hidden until they are read, so no other choice
// flashes.
const stepClass = computed(() =>
  settings.isCourseReady || step.value === 'details' ? '' : 'invisible',
)
// The URL names the step, and the page is built without a query. Hidden until the step is
// known.
const formClass = computed(() => [
  (!isStepKnown.value || (!requestedStep.value && !accountStore.isHydrated)) && 'invisible',
  leaving.value && 'pointer-events-none',
])

const hasAccents = computed(() => settings.language.accents.length > 0)
const continueLabel = computed(() => (isLastStep.value ? 'Start practicing' : 'Continue'))

async function goToStep(index: number) {
  const form = formRef.value
  if (leaving.value) {
    return
  }
  if (form) {
    await new Promise<void>((resolve) => {
      leaving.value = fadeOut(form, resolve)
    })
  }
  if (STEPS[index] === 'practice') {
    await until(storiesStatus).toMatch((status) => status !== 'pending', { timeout: 600 })
  }
  storyId.value = ''
  await router.push({ query: { step: String(index + 1) } })
}

function goForward() {
  void goToStep(stepIndex.value + 1)
}

function goBack() {
  void (chosenStoryId.value
    ? router.push({ path: '/practice', query: { story: chosenStoryId.value } })
    : goToStep(stepIndex.value - 1))
}

function skipDetails() {
  name.value = ''
  place.value = ''
  ageRange.value = ''
  goForward()
}

/** Save the fields that were filled in. An empty field does not clear a saved value. */
async function saveDetails() {
  const displayName = name.value.trim()
  if (!displayName && !place.value && !ageRange.value) {
    return
  }
  const details = {
    ...(displayName && { displayName }),
    ...(place.value && { place: place.value }),
    ...(ageRange.value && { ageRange: ageRange.value }),
  }
  await accountStore.updateAccount(() => details)
}

function enterStep() {
  leaving.value?.revert()
  leaving.value = undefined
  // After a long step the page is scrolled down, below the title of the next step.
  window.scrollTo({ top: 0 })
  if (formRef.value) {
    bringIn(formRef.value)
  }
}

async function submitStep() {
  if (!isLastStep.value) {
    goForward()
    return
  }

  isSaving.value = true
  try {
    await saveDetails()
    await router.push(
      practiceView.value === 'custom'
        ? '/practice/custom'
        : formatPracticePath({
            ...settings.course,
            storyId: chosenStoryId.value || storyId.value,
          }),
    )
  } finally {
    isSaving.value = false
  }
}

watch(step, enterStep, { flush: 'post' })

usePageSeo({
  title: 'Get started',
  description: 'Choose a language and a level, then start practicing.',
})
</script>

<template>
  <form ref="form" class="flex flex-col gap-8" :class="formClass" @submit.prevent="submitStep">
    <SitePageHeader :title="title" />

    <div v-if="!chosenStoryId" data-stays class="flex items-center gap-4">
      <progress
        :value="stepIndex + 1"
        :max="STEPS.length"
        aria-hidden="true"
        class="story-progress h-1.5 flex-1"
      />
      <p
        data-view="step-position"
        :data-value="stepIndex + 1"
        class="text-sm text-(--ink-secondary) tabular-nums"
        role="status"
      >
        {{ progressLabel }}
      </p>
    </div>

    <div :key="step" :class="stepClass">
      <div v-if="step === 'details'" class="flex flex-col gap-5 sm:max-w-md">
        <ProfileDetailFieldset
          v-model:name="name"
          v-model:place="place"
          v-model:age-range="ageRange"
        />
      </div>
      <CourseLanguageStep v-else-if="step === 'language'" @picked="goForward" />
      <CourseLevelStep v-else-if="step === 'level'" @picked="goForward" />
      <CoursePracticeKindStep v-else-if="step === 'kind'" @picked="goForward" />
      <div v-else data-stagger class="flex flex-col gap-6">
        <CourseCustomPracticeStep v-if="practiceView === 'custom'" />
        <CourseStoryStep
          v-else
          :selected-id="storyId"
          :only-id="chosenStoryId"
          @selected="storyId = $event"
        />
        <CourseDirectionPicker class="self-start" />
        <ProfilePreferenceFieldset :has-accents="hasAccents" />
      </div>
    </div>

    <div class="flex items-center gap-3">
      <UiButton v-if="stepIndex > 0" data-action="back" @click="goBack">Back</UiButton>
      <UiButton data-action="continue" variant="primary" type="submit" :disabled="isSaving">
        {{ continueLabel }}
      </UiButton>
      <UiButton v-if="step === 'details'" data-action="skip-details" @click="skipDetails"
        >Skip</UiButton
      >
    </div>
  </form>
</template>
