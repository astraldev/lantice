<script setup lang="ts">
import { computed } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { storyPaths } from '~/practice/routes/story-paths'
import { useStoriesPage } from '~/practice/routes/useStoriesPage'
import { useStoryAddress } from '~/practice/routes/useStoryAddress'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

const { isReady, address } = useStoryAddress()
const { goBack } = useStoriesPage()
const router = useRouter()
const settings = useSettingsStore()
const { stories, error } = useCorpusLevel(address)

/** Custom practice has no story, so it uses the chosen language. */
const language = computed(() => {
  const { storyId, language: storyLanguage } = address.value
  return (storyId && findSupportedLanguage(storyLanguage)) || settings.language
})
const story = computed(() => stories.value.find((item) => item.id === address.value.storyId))
/** True when the stories did not load, or when the link names one that was removed. */
const isStoryMissing = computed(() => {
  const hasLoaded = stories.value.length > 0 || Boolean(error.value)
  return Boolean(address.value.storyId) && hasLoaded && !story.value
})
const title = computed(() =>
  address.value.storyId ? 'Set up your story' : 'Set up your practice',
)
// The build does not know the query, which names the story, so the form is hidden until it is read.
const formClass = computed(() => (isReady.value ? '' : 'invisible'))

const languageWarning = computed(
  () =>
    `This story is still in ${language.value.name}. You can pick a ${settings.language.name} one instead.`,
)

function start() {
  const { direction } = settings.course
  return router.push(
    address.value.storyId
      ? storyPaths.typing({ ...address.value, direction })
      : '/practice/custom',
  )
}

usePageSeo({
  title: 'Set up your practice',
  description: 'Choose what to translate and how it is checked, then start practicing.',
})
</script>

<template>
  <section
    v-if="isStoryMissing"
    data-view="story-error"
    class="flex flex-col items-start gap-8"
  >
    <SitePageHeader
      title="This story did not load"
      lead="It may have been removed. Pick another one, or check your connection."
    />
    <UiButton data-action="back-to-stories" variant="primary" to="/practice"
      >Back to stories</UiButton
    >
  </section>

  <CourseSetupForm
    v-else
    :title="title"
    submit-label="Start practicing"
    has-back
    :class="formClass"
    @submitted="start"
    @back="goBack(address.storyId)"
  >
    <CoursePracticeStep :language="language">
      <div v-if="address.storyId" class="flex min-h-30 flex-col gap-1 tile p-4 sm:px-5">
        <template v-if="story">
          <h2 data-view="setup-story" :data-value="story.id" class="text-lg font-medium">
            <bdi :lang="story.language">{{ story.title }}</bdi>
          </h2>
          <p class="text-(--ink-secondary) italic">{{ story.summary }}</p>
          <p class="mt-auto pt-2 text-(--ink-secondary)">
            {{ story.sentenceCount }} sentences
          </p>
        </template>
      </div>
      <CourseCustomPracticeStep v-else />
    </CoursePracticeStep>
    <CourseLanguageWarning
      v-if="address.storyId"
      :language="address.language"
      :message="languageWarning"
    >
      <UiButton data-action="open-chosen-stories" variant="primary" to="/practice"
        >Pick a story</UiButton
      >
    </CourseLanguageWarning>
  </CourseSetupForm>
</template>
