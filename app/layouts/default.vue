<template>
  <div class="flex flex-col bg-(--surface-page) text-(--ink-primary)">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-(--accent-primary) focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-(--accent-ink)"
    >
      Skip to content
    </a>

    <div class="flex min-h-svh flex-col">
      <SiteHeader />
      <main
        id="main-content"
        class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-10 sm:px-8 sm:py-14"
      >
        <slot />
      </main>
    </div>

    <SiteFooter />
  </div>
</template>
