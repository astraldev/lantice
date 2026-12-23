<script setup lang="ts">
import { computed } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

export interface PreferenceListProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceListProps>(), { hasAccents: true })

const accountStore = useAccountStore()

const showWordSlots = computed({
  get: () => accountStore.preferences.showWordSlots,
  set: (value) => accountStore.updatePreferences({ showWordSlots: value }),
})
const strictAccents = computed({
  get: () => accountStore.preferences.strictAccents,
  set: (value) => accountStore.updatePreferences({ strictAccents: value }),
})
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <UiSwitch
      v-model="showWordSlots"
      label="Word lengths"
      description="Show how long each word is"
    />
    <UiSwitch
      v-if="hasAccents"
      v-model="strictAccents"
      label="Exact accents"
      description="Typing e for é counts as a mistake"
    />
  </div>
</template>
