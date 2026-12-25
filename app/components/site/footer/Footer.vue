<template>
  <footer
    data-view="site-footer"
    class="relative border-t border-(--border-subtle) bg-(--surface-page)"
  >
    <div
      class="mx-auto flex max-w-5xl flex-col gap-4 px-10 pt-7 pb-3 text-base text-(--ink-secondary) sm:flex-row sm:items-center sm:justify-between sm:px-10.5"
    >
      <SiteFooterCredit />

      <nav aria-label="Footer" class="flex flex-wrap items-center gap-6">
        <NuxtLink
          data-action="open-page"
          data-value="/privacy"
          to="/privacy"
          class="inline-flex min-h-11 items-center hover:text-(--ink-primary)"
        >
          Privacy
        </NuxtLink>
        <NuxtLink
          data-action="open-page"
          data-value="/terms"
          to="/terms"
          class="inline-flex min-h-11 items-center hover:text-(--ink-primary)"
        >
          Terms
        </NuxtLink>
        <a
          data-action="open-author"
          href="https://github.com/astraldev"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-11 items-center gap-1.5 hover:text-(--ink-primary)"
        >
          <Icon name="lucide:github" class="size-4 shrink-0" />
          <span>GitHub</span>
        </a>
      </nav>
    </div>

    <UiDither shape="wave" class="relative h-28 w-full dither-fade-mask sm:h-36" />
  </footer>
</template>
