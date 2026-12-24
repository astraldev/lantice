<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'

import { usePageQuery } from '~/composables/usePageQuery'
import { usePageSeo } from '~/composables/usePageSeo'
import { useCourseStore } from '~/stores/practice/course'
import { useAccountStore } from '~/stores/profile/account'
import { formatPracticePath } from '~/utils/practice/route'

const STEPS = ['details', 'language', 'level', 'story'] as const
const TITLES = {
  details: 'Tell us about you',
  language: 'What do you want to practice?',
  level: 'How much do you know?',
  story: 'Which story first?',
}

const { isReady: isStepKnown, readQuery } = usePageQuery()
const router = useRouter()
const courseStore = useCourseStore()
const accountStore = useAccountStore()

const name = ref('')
const place = ref('')
const ageRange = ref('')
const storyId = ref('')
const isSaving = shallowRef(false)

const stepIndex = computed(() => {
  const requested = Number(readQuery('step')) || 1
  return Math.min(Math.max(requested, 1), STEPS.length) - 1
})
const step = computed(() => STEPS[stepIndex.value] ?? 'details')
const isLastStep = computed(() => stepIndex.value === STEPS.length - 1)

const progressLabel = computed(() => `Step ${stepIndex.value + 1} of ${STEPS.length}`)
const title = computed(() => TITLES[step.value])

// Saved choices are only known in the browser, so they are not shown and then replaced.
const stepClass = computed(() =>
  courseStore.isReady || step.value === 'details' ? 'animate-appear' : 'invisible',
)
// The address says which step is open, and the static page is built without it.
const formClass = computed(() => (isStepKnown.value ? '' : 'invisible'))

const hasAccents = computed(() => courseStore.language.accents.length > 0)
const continueLabel = computed(() => (isLastStep.value ? 'Start reading' : 'Continue'))

async function goToStep(index: number) {
  storyId.value = ''
  await router.push({ query: { step: String(index + 1) } })
}

function goForward() {
  void goToStep(stepIndex.value + 1)
}

function skipDetails() {
  name.value = ''
  place.value = ''
  ageRange.value = ''
  goForward()
}

/** Save what was filled in. Blank fields leave an existing profile as it is. */
async function saveDetails() {
  const displayName = name.value.trim()
  if (!displayName && !place.value && !ageRange.value) {
    return
  }
  await accountStore.updateAccount({
    ...(displayName && { displayName }),
    ...(place.value && { place: place.value }),
    ...(ageRange.value && { ageRange: ageRange.value }),
  })
}

function pickStory(id: string) {
  storyId.value = id
}

async function submitStep() {
  if (!isLastStep.value) {
    goForward()
    return
  }

  isSaving.value = true
  try {
    await saveDetails()
    await router.push(formatPracticePath({ ...courseStore.course, storyId: storyId.value }))
  } finally {
    isSaving.value = false
  }
}

usePageSeo({
  title: 'Get started',
  description: 'Choose a language and a level, then start your first story.',
})
</script>

<template>
  <form class="flex flex-col gap-8" :class="formClass" @submit.prevent="submitStep">
    <SitePageHeader :title="title" />

    <div class="flex items-center gap-4">
      <progress
        :value="stepIndex + 1"
        :max="STEPS.length"
        aria-hidden="true"
        class="story-progress h-1.5 flex-1"
      />
      <p
        data-view="step-position"
        class="text-sm text-(--ink-secondary) tabular-nums"
        role="status"
      >
        {{ progressLabel }}
      </p>
    </div>

    <div :key="step" :class="stepClass">
      <div v-if="step === 'details'" class="flex flex-col gap-5 sm:max-w-md">
        <p class="text-(--ink-secondary)">All optional, and saved only on this device.</p>
        <ProfileDetailFields
          v-model:name="name"
          v-model:place="place"
          v-model:age-range="ageRange"
        />
      </div>
      <CourseLanguageStep v-else-if="step === 'language'" @picked="goForward" />
      <CourseLevelStep v-else-if="step === 'level'" />
      <div v-else class="flex flex-col gap-6">
        <CourseStoryStep :selected-id="storyId" @selected="pickStory" />
        <CourseDirectionPicker class="self-start" />
        <ProfilePreferenceChecks :has-accents="hasAccents" />
      </div>
    </div>

    <div class="flex items-center gap-3">
      <UiButton v-if="stepIndex > 0" data-action="back" @click="goToStep(stepIndex - 1)"
        >Back</UiButton
      >
      <UiButton data-action="continue" variant="primary" type="submit" :disabled="isSaving">
        {{ continueLabel }}
      </UiButton>
      <UiButton v-if="step === 'details'" data-action="skip-details" @click="skipDetails"
        >Skip</UiButton
      >
    </div>
  </form>
</template>
