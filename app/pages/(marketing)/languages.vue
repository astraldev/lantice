<script setup lang="ts">
import { computed } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { useCorpusManifest } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'

const courseStore = useCourseStore()
const { data: manifest } = await useCorpusManifest()

const languages = computed(() =>
  SUPPORTED_LANGUAGES.map((entry) => {
    const available = manifest.value.languages.find((item) => item.code === entry.code)
    const levels = available?.levels.map((item) => item.level) ?? []
    return {
      language: entry,
      levelRange: `${levels[0]} to ${levels.at(-1)}`,
      storyCount: available?.storyCount ?? 0,
    }
  }),
)
const sources = computed(() => manifest.value.sources)

function pick(code: string) {
  courseStore.course.language = code
}

useSeoMeta({
  title: 'Languages',
  description: 'Pick a language and start a story.',
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-8">
    <SitePageHeader title="Languages" />

    <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      <li v-for="item in languages" :key="item.language.code">
        <NuxtLink
          to="/onboarding?step=3"
          class="block h-full overflow-hidden panel transition-colors hover:border-(--accent-primary)"
          @click="pick(item.language.code)"
        >
          <LanguageCardFace :language="item.language">
            <span class="text-(--ink-secondary)">
              {{ item.levelRange }}, {{ item.storyCount }} stories
            </span>
          </LanguageCardFace>
        </NuxtLink>
      </li>
    </ul>

    <div v-if="sources.length > 0" class="mt-auto pt-8 text-sm text-(--ink-secondary)">
      <p>Stories come from these open collections:</p>
      <ul>
        <li v-for="source in sources" :key="`${source.dataset}:${source.license}`">
          <a
            :href="source.attributionUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="underline underline-offset-4 hover:text-(--ink-primary)"
            >{{ source.dataset }}</a>, {{ source.license }}
        </li>
      </ul>
    </div>
  </div>
</template>
