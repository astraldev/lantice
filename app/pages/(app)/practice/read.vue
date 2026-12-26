<script setup lang="ts">
import { useToggle } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'

import { useStory } from '~/composables/corpus/useStory'
import { useLanguageNotice } from '~/composables/course/useLanguageNotice'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { storyPaths } from '~/practice/routes/story-paths'
import { useStartPath } from '~/practice/routes/useStartPath'
import { useStoryAddress } from '~/practice/routes/useStoryAddress'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

const { address } = useStoryAddress()
const { language } = storeToRefs(useSettingsStore())

const { stories, details, story, hasFailed } = useStory(() => ({
  ...address.value,
  direction: 'from-english',
}))
const { isOtherLanguage, needsNotice, allowStoryLanguage, practiceStoryLanguage } =
  useLanguageNotice(details)

const startPath = useStartPath(details)
const [showsEnglish, toggleEnglish] = useToggle()

const englishLabel = computed(() => (showsEnglish.value ? 'Hide English' : 'Show English'))
const storyLanguage = computed(() => findSupportedLanguage(details.value?.language ?? ''))
// A space keeps the height of a line while the story loads.
const title = computed(() => details.value?.title ?? '\u00A0')
const lead = computed(() =>
  details.value
    ? `${storyLanguage.value?.name} ${details.value.level}, ${details.value.sentenceCount} sentences`
    : '\u00A0',
)
const storiesLabel = computed(() =>
  isOtherLanguage.value ? `${language.value.name} stories` : 'All stories',
)
// The Stories page opens the story that was read.
const storiesPath = computed(() => storyPaths.list(details.value?.id))
const nextPath = computed(() => {
  // The next story would not be in the chosen language either, so no button opens it.
  if (isOtherLanguage.value) {
    return undefined
  }
  const position = stories.value.findIndex((item) => item.id === details.value?.id)
  const next = stories.value[position + 1]
  return next ? storyPaths.reading({ ...next, storyId: next.id }) : undefined
})

const languageWarning = computed(
  () =>
    `You can finish this ${storyLanguage.value?.name} story. The next stories you open will be in ${language.value.name}.`,
)

// The next story has the same path, so the router does not scroll back to the top.
watch(story, () => window.scrollTo({ top: 0 }), { flush: 'post' })

usePageSeo({
  title: 'Read a story',
  description: 'Read a whole short story, with the English of each sentence one tap away.',
})
</script>

<template>
  <section v-if="hasFailed" data-view="story-error" class="flex flex-col items-start gap-8">
    <SitePageHeader
      title="This story did not load"
      lead="It may have been removed. Pick another one, or check your connection."
    />
    <UiButton data-action="back-to-stories" variant="primary" to="/practice"
      >Back to stories</UiButton
    >
  </section>

  <CourseLanguageNotice
    v-else-if="details && needsNotice"
    :story="details"
    @kept="allowStoryLanguage"
    @switched="practiceStoryLanguage"
  />

  <div v-else class="flex flex-col gap-8">
    <CourseLanguageWarning
      v-if="details"
      v-slot="{ close }"
      :language="details.language"
      :message="languageWarning"
    >
      <UiButton data-action="keep-reading" variant="primary" @click="close"
        >Keep reading</UiButton
      >
    </CourseLanguageWarning>
    <SitePageHeader :title="title" :lead="lead">
      <UiButton data-action="back-to-stories" :to="storiesPath">
        <Icon name="lucide:arrow-left" class="size-4.5" />
        {{ storiesLabel }}
      </UiButton>
      <UiButton
        data-action="toggle-english"
        button-class="md:hidden"
        @click="toggleEnglish()"
        >{{ englishLabel }}</UiButton
      >
    </SitePageHeader>

    <div class="grid items-start gap-10 md:grid-cols-[3fr_2fr] lg:gap-16">
      <div v-if="story" :key="story.id" class="flex animate-appear flex-col gap-8">
        <ol data-view="story-text" class="-mx-4 flex flex-col gap-1">
          <CourseStorySentence
            v-for="sentence in story.sentences"
            :key="sentence.index"
            :sentence="sentence"
            :language="story.typed.language"
            :dir="story.typed.dir"
            :shows-all="showsEnglish"
          />
        </ol>
        <CourseStoryCredit :source="story.source" />
      </div>
      <UiSkeleton v-else :count="8" shape-class="h-8 rounded-xl" class="flex flex-col gap-6" />

      <aside aria-label="Story actions" class="flex flex-col gap-3 md:sticky md:top-8">
        <UiIllustration
          name="reading-side"
          alt=""
          has-backdrop
          figure-class="-mt-8 mb-1 max-w-96 max-md:hidden"
        />
        <UiButton data-action="practice-story" variant="primary" :to="startPath"
          >Practice this story</UiButton
        >
        <div class="flex gap-3">
          <UiButton
            v-if="nextPath"
            data-action="read-next-story"
            :to="nextPath"
            button-class="flex-1"
            >Next story</UiButton
          >
          <UiButton
            data-action="toggle-english"
            button-class="flex-1 max-md:hidden"
            @click="toggleEnglish()"
            >{{ englishLabel }}</UiButton
          >
        </div>
      </aside>
    </div>
  </div>
</template>
