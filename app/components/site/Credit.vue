<template>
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
</template>
