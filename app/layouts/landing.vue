<template>
  <div class="flex flex-col bg-(--surface-page) text-(--ink-primary)">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-(--accent-primary) focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-(--accent-ink)"
    >
      Skip to content
    </a>

    <div class="flex min-h-svh flex-col">
      <slot />
    </div>

    <SiteFooter />
  </div>
</template>
