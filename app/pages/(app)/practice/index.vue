<script setup lang="ts">
import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { usePageSeo } from '~/composables/usePageSeo'
import { formatPracticePath } from '~/utils/practice/route'

// Links to these pages only appear in the browser, so the build cannot find them by itself.
prerenderRoutes(
  SUPPORTED_LANGUAGES.flatMap(({ code }) =>
    CEFR_LEVELS.map((level) => formatPracticePath({ language: code, level: level.code })),
  ),
)

usePageSeo({
  title: 'Stories',
  description: 'Short stories to translate word by word, in six languages and five levels.',
})
</script>

<template>
  <CourseStoryPath />
</template>
