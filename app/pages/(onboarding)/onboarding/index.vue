<script setup lang="ts">
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

definePageMeta({ layout: 'onboarding' })

useSeoMeta({
  title: 'Pick a language · Onboarding',
  description: 'Choose your target language to begin practicing graded stories.',
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <OnboardingProgress :current-step="1" />
    <OnboardingLanguageStep :languages="SUPPORTED_LANGUAGES" />
  </div>
</template>
