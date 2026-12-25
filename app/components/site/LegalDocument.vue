<script setup lang="ts">
import { usePageSeo } from '~/composables/page/usePageSeo'

export interface LegalDocumentProps {
  /** File in `content/legal`, without its extension. */
  name: 'privacy' | 'terms'
}

const props = defineProps<LegalDocumentProps>()

const { data: legal } = await useFetch(() => `/api/legal/${props.name}`)

usePageSeo({
  title: legal.value?.title ?? '',
  description: legal.value?.description ?? '',
})
</script>

<template>
  <article v-if="legal" class="flex flex-col gap-8">
    <div class="flex flex-col gap-1.5">
      <SitePageHeader :title="legal.title" />
      <p class="text-sm text-(--ink-secondary)">Last updated {{ legal.updated }}</p>
    </div>

    <div class="grid items-start gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="On this page" class="hidden lg:sticky lg:top-8 lg:block">
        <p class="mb-3 text-base font-medium text-(--ink-primary)">On this page</p>
        <ol class="flex flex-col gap-1 border-l border-(--border-subtle)">
          <li v-for="section in legal.sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              class="block py-1.5 pl-4 text-base text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
            >
              {{ section.text }}
            </a>
          </li>
        </ol>
      </nav>

      <MDCRenderer data-view="legal-text" :body="legal.body" class="markdown max-w-[65ch]" />
    </div>
  </article>
</template>
