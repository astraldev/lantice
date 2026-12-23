<script setup lang="ts">
import { computed } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { useCorpusManifest } from '~/composables/useCorpus'

const { data: manifest } = await useCorpusManifest()

const languages = computed(() => {
  const counts = new Map(
    manifest.value.languages.map((entry) => [entry.code, entry.storyCount]),
  )
  return SUPPORTED_LANGUAGES.filter((entry) => entry.available).map((entry) => {
    const count = counts.get(entry.code) ?? 0
    return {
      ...entry,
      path: `/onboarding?lang=${entry.code}&step=3`,
      levelRange: `${entry.levels[0]} to ${entry.levels.at(-1)}`,
      countLabel: count > 0 ? `${count} stories` : '',
    }
  })
})

const sources = computed(() => manifest.value.sources)

useSeoMeta({
  title: 'Languages',
  description: 'Pick a language and start a story.',
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-8">
    <SitePageHeader title="Languages" />

    <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      <li v-for="item in languages" :key="item.code">
        <NuxtLink
          :to="item.path"
          class="flex h-full flex-col items-center gap-4 panel px-3 py-7 text-center transition-colors hover:border-(--accent-primary)"
        >
          <span
            class="flex size-16 items-center justify-center rounded-full bg-(--accent-primary-soft) text-2xl font-medium text-(--accent-primary)"
            :lang="item.code"
            aria-hidden="true"
          >
            {{ item.monogram }}
          </span>
          <span class="flex flex-col">
            <span class="text-lg font-medium" :lang="item.code">{{ item.nativeName }}</span>
            <span class="text-(--ink-secondary)">{{ item.name }}, {{ item.levelRange }}</span>
            <span class="min-h-6 text-(--ink-secondary)">{{ item.countLabel }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>

    <div v-if="sources.length > 0" class="mt-auto pt-8 text-sm text-(--ink-secondary)">
      <p>Stories come from these open collections:</p>
      <ul>
        <li v-for="source in sources" :key="`${source.dataset}:${source.license}`">
          <a
            :href="source.attributionUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="underline underline-offset-4 hover:text-(--ink-primary)"
            >{{ source.dataset }}</a>, {{ source.license }}
        </li>
      </ul>
    </div>
  </div>
</template>
