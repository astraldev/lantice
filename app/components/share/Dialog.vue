<script setup lang="ts">
import { computed } from 'vue'

import type { ShareProgress } from '~/components/share/Card.vue'

export interface ShareDialogProps extends ShareProgress {
  /** Shows only the icon on the button, without its label. @default false */
  isIconOnly?: boolean
}

const props = withDefaults(defineProps<ShareDialogProps>(), { isIconOnly: false })

const progress = computed(() => {
  const { isIconOnly, ...shared } = props
  return shared
})
const triggerVariant = computed(() => (props.isIconOnly ? 'icon' : 'secondary'))
const triggerLabel = computed(() => (props.isIconOnly ? 'Share' : undefined))
</script>

<template>
  <UiDialog
    title="Share progress"
    description="Share a picture of your progress."
    hides-description
  >
    <template #trigger>
      <UiButton data-action="open-share" :variant="triggerVariant" :aria-label="triggerLabel">
        <Icon name="lucide:share" class="size-5" />
        <template v-if="!isIconOnly">Share</template>
      </UiButton>
    </template>
    <SharePanel v-bind="progress" />
  </UiDialog>
</template>
