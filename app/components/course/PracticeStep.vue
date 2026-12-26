<script setup lang="ts">
import { computed } from 'vue'

import type { LanguageCatalogEntry } from '#shared/data/languages'

export interface PracticeStepProps {
  /** Language to translate, which is that of the story when one was picked. */
  language: LanguageCatalogEntry
}

const props = defineProps<PracticeStepProps>()

const hasAccents = computed(() => props.language.accents.length > 0)
</script>

<template>
  <div data-stagger class="flex flex-col gap-6">
    <slot />
    <CourseDirectionPicker :language-name="language.name" class="self-start" />
    <ProfilePreferenceFieldset :has-accents="hasAccents" />
  </div>
</template>
