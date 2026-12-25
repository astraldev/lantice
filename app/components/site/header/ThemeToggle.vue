<script setup lang="ts">
const colorMode = useColorMode()

function toggle() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <UiButton
    data-action="switch-theme"
    variant="icon"
    aria-label="Switch theme"
    @click="toggle"
  >
    <Icon name="lucide:moon" class="size-4.5 dark:hidden" />
    <Icon name="lucide:sun" class="hidden size-4.5 dark:block" />
  </UiButton>
</template>
