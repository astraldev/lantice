<script setup lang="ts">
import { shallowRef } from 'vue'

import { useAppVersion } from '~/composables/useAppVersion'

const { canInstall, install } = useAppVersion()

/** Shown when the browser has no install window that a page can open. */
const steps = shallowRef('')
const hasSteps = shallowRef(false)

function describeSteps(): string {
  // An iPad names itself a Mac, so touch tells it apart.
  const isIphoneOrIpad = 'standalone' in navigator && navigator.maxTouchPoints > 0
  if (isIphoneOrIpad) {
    return 'Tap Share, then Add to Home Screen.'
  }
  const { userAgent } = navigator
  if (userAgent.includes('Android')) {
    return 'Tap ⋮ at the top right, then Add to Home screen.'
  }
  // Edge and Chrome both name Chrome and Safari too, so the order matters.
  if (userAgent.includes('Edg/')) {
    return 'Click … at the top right, then More tools, Apps, and Install this site as an app.'
  }
  if (userAgent.includes('Chrome/')) {
    return 'Click ⋮ at the top right, then Cast, save and share, and Install page as app.'
  }
  if (userAgent.includes('Safari/')) {
    return 'In the menu bar, click File, then Add to Dock.'
  }
  return 'Open Lantice in Chrome, Edge or Safari, and install it from there.'
}

async function handleInstall() {
  const hasOpened = await install()
  if (!hasOpened) {
    steps.value = describeSteps()
    hasSteps.value = true
  }
}
</script>

<template>
  <UiLabeledRow
    v-if="canInstall"
    data-view="install"
    label="Lantice app"
    description="Open it from your home screen"
  >
    <UiButton data-action="install-app" @click="handleInstall">Install</UiButton>
    <UiDialog
      v-model:open="hasSteps"
      data-view="install-steps"
      title="Install Lantice"
      :description="steps"
      content-class="max-sm:mb-4"
    />
  </UiLabeledRow>
</template>
