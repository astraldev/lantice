<script setup lang="ts">
import { computed } from 'vue'

import type { StoryListItem } from '#shared/types/corpus'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

export interface LanguageNoticeProps {
  /** Story that is not in the language the person practices. */
  story: StoryListItem
}

const emit = defineEmits<{
  kept: []
  switched: []
}>()

const props = defineProps<LanguageNoticeProps>()

const settings = useSettingsStore()

const language = computed(() => findSupportedLanguage(props.story.language))
</script>

<template>
  <section
    data-view="language-notice"
    class="my-auto grid items-center gap-10 md:grid-cols-[3fr_2fr] lg:gap-16"
  >
    <div data-stagger class="flex flex-col gap-8">
      <SitePageHeader
        :title="`This story is in ${language?.name}`"
        :lead="`You practice ${settings.language.name}.`"
      />

      <div class="flex items-center gap-4 tile p-4 sm:max-w-md">
        <span
          class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-(--surface-page) text-lg font-semibold"
          :lang="story.language"
          aria-hidden="true"
          >{{ language?.monogram }}</span
        >
        <p class="flex min-w-0 flex-col">
          <bdi class="font-medium" :lang="story.language">{{ story.title }}</bdi>
          <span class="text-(--ink-secondary)">
            {{ language?.name }} {{ story.level }}, {{ story.sentenceCount }} sentences
          </span>
        </p>
      </div>

      <div class="flex gap-3 max-sm:flex-col">
        <UiButton data-action="keep-story" variant="primary" @click="emit('kept')"
          >Open this story</UiButton
        >
        <UiButton data-action="switch-language" @click="emit('switched')"
          >Switch to {{ language?.name }} {{ story.level }}</UiButton
        >
      </div>
    </div>

    <UiIllustration
      name="reading-side"
      alt=""
      has-backdrop
      figure-class="max-w-96 max-md:order-first max-md:max-w-64"
    />
  </section>
</template>
