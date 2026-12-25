<script setup lang="ts">
const REPOSITORY_URL = 'https://github.com/astraldev/lantice'

const { version, builtOn, commit } = useRuntimeConfig().public

const versionUrl = commit ? `${REPOSITORY_URL}/commit/${commit}` : REPOSITORY_URL
const commitLabel = commit ? ` (${commit.slice(0, 7)})` : ''
</script>

<template>
  <div class="flex flex-col gap-1">
    <p class="group inline-flex items-center gap-1.5">
      <span>Made with</span>
      <Icon
        name="lucide:heart"
        class="size-4 shrink-0 text-(--accent) transition-transform duration-200 group-hover:scale-110 [&_path]:transition-[fill] [&_path]:duration-200 group-hover:[&_path]:fill-current"
        aria-label="love"
        :aria-hidden="false"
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
    <a
      data-action="open-version"
      :data-value="commit"
      :href="versionUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="w-fit text-sm tabular-nums underline-offset-4 hover:text-(--ink-primary) hover:underline"
    >
      Version {{ version }}{{ commitLabel }}, {{ builtOn }}
    </a>
  </div>
</template>
