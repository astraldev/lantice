<script setup lang="ts">
export interface LegalSection {
  /** URL hash identifier for anchor navigation. */
  id: string
  /** Section heading. */
  heading: string
  /** Body paragraphs in the section. */
  paragraphs: string[]
}

export interface LegalDocumentProps {
  /** Page title rendered in the main `<h1>`. */
  title: string
  /** Last revision date label, such as `December 2026`. */
  updatedLabel: string
  /** Ordered legal sections with anchor ids. */
  sections: LegalSection[]
}

defineProps<LegalDocumentProps>()
</script>

<template>
  <article class="flex flex-col gap-8">
    <div class="flex flex-col gap-1.5">
      <SitePageHeader :title="title" />
      <p class="text-sm text-(--ink-secondary)">Last updated {{ updatedLabel }}</p>
    </div>

    <div class="grid items-start gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="On this page" class="hidden lg:sticky lg:top-8 lg:block">
        <p class="mb-3 text-base font-medium text-(--ink-primary)">On this page</p>
        <ol class="flex flex-col gap-1 border-l border-(--border-subtle)">
          <li v-for="section in sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              class="block py-1.5 pl-4 text-base text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
            >
              {{ section.heading }}
            </a>
          </li>
        </ol>
      </nav>

      <div class="flex max-w-[65ch] flex-col gap-10">
        <section
          v-for="section in sections"
          :key="section.id"
          :id="section.id"
          class="flex scroll-mt-8 flex-col gap-3"
        >
          <h2 class="text-2xl font-semibold tracking-tight">{{ section.heading }}</h2>
          <p
            v-for="paragraph in section.paragraphs"
            :key="paragraph"
            class="text-base leading-relaxed text-(--ink-secondary)"
          >
            {{ paragraph }}
          </p>
        </section>
      </div>
    </div>
  </article>
</template>
