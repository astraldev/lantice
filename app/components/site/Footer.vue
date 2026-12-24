<template>
  <footer class="relative border-t border-(--border-subtle) bg-(--surface-page)">
    <div
      class="mx-auto flex max-w-5xl flex-col gap-4 px-5 pt-7 pb-3 text-base text-(--ink-secondary) sm:flex-row sm:items-center sm:justify-between sm:px-8"
    >
      <p class="group inline-flex items-center gap-1.5">
        <span>Made with</span>
        <Icon
          name="lucide:heart"
          class="size-4 shrink-0 text-(--accent) transition-transform duration-200 group-hover:scale-110 [&_path]:transition-[fill] [&_path]:duration-200 group-hover:[&_path]:fill-current"
          aria-label="love"
        />
        <span>by</span>
        <a
          data-action="open-author"
          href="https://github.com/astraldev"
          target="_blank"
          rel="noopener noreferrer"
          class="text-(--ink-primary) underline-offset-4 hover:underline"
        >
          @astraldev
        </a>
      </p>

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
          <Icon name="lucide:github" class="size-4 shrink-0" aria-hidden="true" />
          <span>GitHub</span>
        </a>
      </nav>
    </div>

    <SiteDitherBand />
  </footer>
</template>
