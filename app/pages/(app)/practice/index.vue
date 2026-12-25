<script setup lang="ts">
import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { formatPracticePath } from '~/practice/route'

// The build follows links to find pages, and the links to these are only drawn in the browser.
prerenderRoutes(
  SUPPORTED_LANGUAGES.flatMap((language) =>
    CEFR_LEVELS.map((level) =>
      formatPracticePath({ language: language.code, level: level.code }),
    ),
  ),
)

usePageSeo({
  title: 'Stories',
  description: `Short stories to translate word by word, in ${SUPPORTED_LANGUAGES.length} languages and ${CEFR_LEVELS.length} levels.`,
})
</script>

<template>
  <CourseStoryPath />
</template>
