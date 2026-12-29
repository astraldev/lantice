<script setup lang="ts">
import type { InstallState } from '~/composables/useAppVersion'
import { useAppVersion } from '~/composables/useAppVersion'

const HINTS: Record<InstallState, string> = {
  ready: 'Open it like any other app',
  installed: "You're using the installed app",
  'share-menu': 'Tap Share, then Add to Home Screen',
  'browser-menu':
    "Install it from your browser's menu, or open it from there if it's installed",
  'in-app-browser': 'Open this page in your browser to install it',
  dock: 'Choose File, then Add to Dock',
  unsupported: "This browser can't install apps. Chrome, Edge or Safari can",
}

const { installState, install } = useAppVersion()
</script>

<template>
  <div
    v-if="installState"
    data-view="install"
    :data-state="installState"
    class="flex w-full items-center justify-between gap-4"
  >
    <p class="flex flex-col gap-0.5">
      <span class="font-medium">Install Lantice</span>
      <span class="text-(--ink-secondary)">{{ HINTS[installState] }}</span>
    </p>
    <UiButton v-if="installState === 'ready'" data-action="install-app" @click="install">
      Install
    </UiButton>
  </div>
</template>
