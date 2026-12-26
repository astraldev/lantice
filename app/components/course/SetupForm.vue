<script setup lang="ts">
import { computed } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'

export interface SetupFormProps {
  /** Heading of the page. */
  title: string
  /** Text of the main button. @default 'Continue' */
  submitLabel?: string
  /** Shows the Back button. */
  hasBack?: boolean
  /** Turns off the main button while the answers are saved. */
  isSaving?: boolean
}

const emit = defineEmits<{
  submitted: []
  back: []
}>()

withDefaults(defineProps<SetupFormProps>(), { submitLabel: 'Continue' })

const settings = useSettingsStore()

// The page is built without the saved choices. They stay hidden until they are read, so the
// default choices do not flash first.
const choicesClass = computed(() => (settings.isCourseReady ? '' : 'invisible'))
</script>

<template>
  <form class="flex flex-col gap-8" @submit.prevent="emit('submitted')">
    <SitePageHeader :title="title" />
    <slot name="progress" />

    <div :class="choicesClass">
      <slot />
    </div>

    <div class="flex items-center gap-3">
      <UiButton v-if="hasBack" data-action="back" @click="emit('back')">Back</UiButton>
      <UiButton data-action="continue" variant="primary" type="submit" :disabled="isSaving">
        {{ submitLabel }}
      </UiButton>
      <slot name="actions" />
    </div>
  </form>
</template>
