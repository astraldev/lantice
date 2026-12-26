<script setup lang="ts">
import { computed, shallowRef } from 'vue'

import type { LanguageCode } from '#shared/types/corpus'
import { useLanguageChange } from '~/composables/course/useLanguageChange'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

export interface LanguageWarningProps {
  /** Language of the open story, which stays open after a change. */
  language: string
  /** What the change means for the open story. */
  message: string
}

defineSlots<{
  /** The main button, for what the person most likely wants next. */
  default(props: { close: () => void }): unknown
}>()

const props = defineProps<LanguageWarningProps>()

const settings = useSettingsStore()

const isOpen = shallowRef(false)
/** Language to go back to. */
const previousLanguage = shallowRef<LanguageCode>()

const description = computed(() => {
  const previousName = findSupportedLanguage(previousLanguage.value ?? '')?.name
  return `${props.message} To practice ${previousName} again, undo the change.`
})

function close() {
  isOpen.value = false
}

function undo() {
  settings.chooseCourse({ language: previousLanguage.value })
  close()
}

useLanguageChange((previous) => {
  // Another tab changed it, and the person sees that one.
  if (!document.hasFocus()) {
    return
  }
  const { language } = settings.course
  // Going back needs no warning, and neither does the language of the story.
  isOpen.value = language !== props.language && language !== previousLanguage.value
  previousLanguage.value = isOpen.value ? previous : undefined
})
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    data-view="language-warning"
    :title="`You now practice ${settings.language.name}`"
    :description="description"
  >
    <div class="flex gap-3 max-sm:flex-col">
      <slot :close="close" />
      <UiButton data-action="switch-back" @click="undo">Undo</UiButton>
    </div>
  </UiDialog>
</template>
