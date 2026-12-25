<script setup lang="ts">
import { computed } from 'vue'

import { useAppVersion } from '~/composables/useAppVersion'

const { canInstall, canAddFromShareMenu, install } = useAppVersion()

const installHint = computed(() =>
  canInstall.value ? 'Open it like any other app' : 'Tap Share, then Add to Home Screen',
)
</script>

<template>
  <div
    v-if="canInstall || canAddFromShareMenu"
    data-view="install"
    class="flex w-full items-center justify-between gap-4"
  >
    <p class="flex flex-col gap-0.5">
      <span class="font-medium">Install Lantice</span>
      <span class="text-(--ink-secondary)">{{ installHint }}</span>
    </p>
    <UiButton v-if="canInstall" data-action="install-app" @click="install">Install</UiButton>
  </div>
</template>
