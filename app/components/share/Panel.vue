<script setup lang="ts">
import { computed, shallowRef, useTemplateRef } from 'vue'

import type { ShareProgress } from '~/components/share/Card.vue'
import { useShareImage } from '~/composables/useShareImage'
import { SHARE_THEMES } from '~/utils/share-themes'
import type { ShareTheme } from '~/utils/share-themes'

const props = defineProps<ShareProgress>()

const theme = shallowRef<ShareTheme>(SHARE_THEMES[0])

const { isReady, hasFailed, canShare, draw, share, save } = useShareImage(
  useTemplateRef('picture'),
  theme,
  'lantice-progress.png',
)
// Many apps drop a separate link next to a picture, so it is part of the text.
function createText() {
  return `${props.meta}: ${location.origin}${props.path}`
}

const saveVariant = computed(() => (canShare.value ? 'secondary' : 'primary'))
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="min-w-0 overflow-hidden rounded-2xl sm:flex-1">
        <div ref="picture" data-view="share-picture">
          <ShareCard v-bind="props" :theme="theme" />
        </div>
      </div>
      <ShareThemePicker v-model="theme" />
    </div>

    <div v-if="hasFailed" class="flex flex-wrap items-center justify-between gap-3">
      <p role="alert" class="text-(--error)">The picture could not be made.</p>
      <UiButton data-action="retry-picture" @click="draw">Try again</UiButton>
    </div>
    <div v-else class="flex flex-wrap gap-3">
      <UiButton
        v-if="canShare"
        data-action="share-picture"
        variant="primary"
        @click="share(createText())"
      >
        Share
      </UiButton>
      <UiButton
        data-action="save-picture"
        :variant="saveVariant"
        :disabled="!isReady"
        @click="save"
      >
        Save image
      </UiButton>
    </div>
  </div>
</template>
