<script setup lang="ts">
import { useAppVersion } from '~/composables/useAppVersion'

const { hasUpdate, isUpdatePostponed, update } = useAppVersion()
</script>

<template>
  <div role="status" class="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md">
    <div
      v-if="hasUpdate && !isUpdatePostponed"
      data-view="update-toast"
      class="flex animate-appear items-center gap-2 panel border border-(--border-subtle) py-3 pr-3 pl-5 shadow-lg"
    >
      <p class="mr-auto">A new version of Lantice is ready</p>
      <UiButton data-action="reload-app" @click="update">Reload</UiButton>
      <UiButton
        data-action="postpone-update"
        variant="icon"
        aria-label="Not now"
        @click="isUpdatePostponed = true"
      >
        <Icon name="lucide:x" class="size-5" />
      </UiButton>
    </div>
  </div>
</template>
