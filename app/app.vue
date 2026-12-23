<template>
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-2xl focus:bg-(--accent-fill) focus:px-5 focus:py-3 focus:font-medium focus:text-(--accent-ink)"
  >
    Skip to content
  </a>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <DictionaryWordDialog />
</template>
