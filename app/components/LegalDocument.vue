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
  /** Short plain summary directly below the title. */
  summary: string
  /** Last revision date label, such as `December 2026`. */
  updatedLabel: string
  /** Ordered legal sections with anchor ids. */
  sections: LegalSection[]
}

defineProps<LegalDocumentProps>()
</script>

<template>
  <article class="flex flex-col gap-10">
    <header class="flex max-w-2xl flex-col gap-3 border-b border-(--border-subtle) pb-8">
      <p class="text-base text-(--ink-muted)">Last updated {{ updatedLabel }}</p>
      <h1 class="text-4xl font-medium tracking-tight sm:text-5xl">{{ title }}</h1>
      <p class="text-base leading-relaxed text-(--ink-secondary)">{{ summary }}</p>
    </header>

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
          <h2 class="text-2xl font-medium tracking-tight">{{ section.heading }}</h2>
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
