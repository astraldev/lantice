<script setup lang="ts">
import { useToggle } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'

import { useStory } from '~/composables/corpus/useStory'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { useStartPath } from '~/practice/useStartPath'
import { useSettingsStore } from '~/stores/profile/settings'

const { readQuery } = usePageQuery()
const { course, language } = storeToRefs(useSettingsStore())

const { stories, details, story, hasFailed } = useStory(() => ({
  ...course.value,
  direction: 'from-english',
  storyId: readQuery('story'),
}))

const startPath = useStartPath(() => details.value?.id ?? '')
const [showsEnglish, toggleEnglish] = useToggle()

const englishLabel = computed(() => (showsEnglish.value ? 'Hide English' : 'Show English'))
// A space keeps the height of a line while the story loads.
const title = computed(() => details.value?.title ?? '\u00A0')
const lead = computed(() =>
  details.value
    ? `${language.value.name} ${course.value.level}, ${details.value.sentenceCount} sentences`
    : '\u00A0',
)
// The Stories page opens the story that was read.
const storiesPath = computed(() => `/practice?story=${details.value?.id ?? ''}`)
const nextStory = computed(() => {
  const position = stories.value.findIndex((item) => item.id === details.value?.id)
  return stories.value[position + 1]
})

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

  <div v-else class="flex flex-col gap-8">
    <SitePageHeader :title="title" :lead="lead">
      <UiButton data-action="back-to-stories" :to="storiesPath">
        <Icon name="lucide:arrow-left" class="size-4.5" />
        All stories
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
            v-if="nextStory"
            data-action="read-next-story"
            :to="`/practice/read?story=${nextStory.id}`"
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
