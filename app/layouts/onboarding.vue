<template>
  <div class="flex min-h-svh flex-col bg-(--surface-page) text-(--ink-primary)">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-(--accent-primary) focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-(--accent-ink)"
    >
      Skip to content
    </a>

    <header
      class="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-5 sm:px-8"
    >
      <NuxtLink
        to="/"
        class="inline-flex min-h-11 items-center gap-2 text-base text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
      >
        <Icon name="lucide:arrow-left" class="size-4" aria-hidden="true" />
        <span>Practice Language</span>
      </NuxtLink>
    </header>

    <main
      id="main-content"
      class="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 pb-16 sm:px-8"
    >
      <slot />
    </main>
  </div>
</template>
