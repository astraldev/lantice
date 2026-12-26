<script setup lang="ts">
import { usePageSeo } from '~/composables/page/usePageSeo'
import { useStoriesPage } from '~/practice/routes/useStoriesPage'

const { goBack, returnToStories } = useStoriesPage()

usePageSeo({
  title: 'Choose a level',
  description: 'Choose how hard your stories are, from first words to B2.',
})
</script>

<template>
  <CourseSetupForm
    title="How much do you know?"
    has-back
    @submitted="returnToStories"
    @back="goBack()"
  >
    <CourseLevelStep @picked="returnToStories" />
  </CourseSetupForm>
</template>
