<script setup lang="ts">
import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { formatPracticePath } from '~/utils/practice/route'

// Links to these pages only appear in the browser, so the build cannot find them by itself.
prerenderRoutes(
  SUPPORTED_LANGUAGES.flatMap(({ code }) =>
    CEFR_LEVELS.map((level) => formatPracticePath({ language: code, level: level.code })),
  ),
)

useSeoMeta({
  title: 'Stories',
  description: 'Pick a story in your language and level.',
})
</script>

<template>
  <CourseStoryPath />
</template>
