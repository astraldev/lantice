<script setup lang="ts">
import type { ShareProgress } from '~/components/share/Card.vue'

const props = defineProps<ShareProgress>()
</script>

<template>
  <UiDialog
    title="Share progress"
    description="A picture of your progress, made on this device."
    hides-description
  >
    <template #trigger>
      <UiButton data-action="open-share">
        <Icon name="lucide:share" class="size-5" aria-hidden="true" />
        Share
      </UiButton>
    </template>
    <SharePanel v-bind="props" />
  </UiDialog>
</template>
