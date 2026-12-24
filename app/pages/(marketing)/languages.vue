<script setup lang="ts">
import { computed } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { LanguageCode } from '~~/shared/types/corpus'

import { useCorpusManifest } from '~/composables/useCorpus'
import { usePageSeo } from '~/composables/usePageSeo'
import { useCourseStore } from '~/stores/practice/course'

const courseStore = useCourseStore()
const { data: manifest } = await useCorpusManifest()

const languages = computed(() =>
  SUPPORTED_LANGUAGES.map((entry) => {
    const available = manifest.value.languages.find((item) => item.code === entry.code)
    return {
      language: entry,
      storyCount: available?.storyCount ?? 0,
    }
  }),
)
const sources = computed(() => manifest.value.sources)

function pick(code: LanguageCode) {
  courseStore.course.language = code
}

usePageSeo({
  title: 'Languages',
  description:
    'Practice French, Japanese, Norwegian, Spanish, German or Arabic with short stories.',
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-8">
    <SitePageHeader title="Languages" />

    <ul data-stagger class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="item in languages" :key="item.language.code">
        <NuxtLink
          data-action="pick-language"
          :data-value="item.language.code"
          to="/onboarding?step=3"
          class="block h-full overflow-hidden rounded-2xl bg-(--surface-subtle) transition hover:bg-(--border-subtle) active:bg-(--border-subtle)"
          @click="pick(item.language.code)"
        >
          <CourseLanguageCardFace
            :language="item.language"
            :is-active="item.language.code === courseStore.language.code"
          >
            <span class="text-(--ink-secondary)"> {{ item.storyCount }} stories </span>
          </CourseLanguageCardFace>
        </NuxtLink>
      </li>
    </ul>

    <div
      v-if="sources.length > 0"
      class="mt-auto flex flex-col gap-3 pt-8 text-sm leading-relaxed text-(--ink-secondary)"
    >
      <p>Stories come from these open collections:</p>
      <ul class="flex flex-col gap-2">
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
