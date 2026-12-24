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
    <Icon name="lucide:moon" class="theme-light-only size-[1.125rem]" aria-hidden="true" />
    <Icon name="lucide:sun" class="theme-dark-only size-[1.125rem]" aria-hidden="true" />
  </UiButton>
</template>
