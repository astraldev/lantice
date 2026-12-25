<script setup lang="ts">
import { computed } from 'vue'

import type { ShareProgress } from '~/components/share/Card.vue'

export interface ShareDialogProps extends ShareProgress {
  /** Shows only the icon, for a quiet spot beside a title. @default false */
  isIconOnly?: boolean
}

const props = withDefaults(defineProps<ShareDialogProps>(), { isIconOnly: false })

const progress = computed(() => {
  const { isIconOnly, ...shared } = props
  return shared
})
const triggerVariant = computed(() => (props.isIconOnly ? 'icon' : 'secondary'))
</script>

<template>
  <UiDialog
    title="Share progress"
    description="Share a picture of your progress."
    hides-description
  >
    <template #trigger>
      <UiButton
        data-action="open-share"
        :variant="triggerVariant"
        :aria-label="isIconOnly ? 'Share' : undefined"
      >
        <Icon name="lucide:share" class="size-5" aria-hidden="true" />
        <template v-if="!isIconOnly">Share</template>
      </UiButton>
    </template>
    <SharePanel v-bind="progress" />
  </UiDialog>
</template>
