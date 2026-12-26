<script setup lang="ts">
import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { LanguageCode } from '#shared/types/corpus'
import { useSettingsStore } from '~/stores/profile/settings'

const emit = defineEmits<{
  picked: []
}>()

const settings = useSettingsStore()

function pick(code: LanguageCode) {
  settings.chooseCourse({ language: code })
  emit('picked')
}
</script>

<template>
  <ul data-stagger class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="item in SUPPORTED_LANGUAGES" :key="item.code">
      <UiChoiceCard
        data-action="pick-language"
        :data-value="item.code"
        layout="cover"
        :is-selected="item.code === settings.language.code"
        @click="pick(item.code)"
      >
        <CourseLanguageCardFace :language="item" />
      </UiChoiceCard>
    </li>
  </ul>
</template>
