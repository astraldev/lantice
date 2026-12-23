<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import { shallowRef, watch } from 'vue'

export interface SiteLink {
  /** Visible link text. */
  label: string
  /** Route path. */
  to: string
  /** Lucide icon name. */
  icon: string
}

export interface SiteLinkGroup {
  /** Heading above the links. */
  label: string
  /** Destinations in display order. */
  links: SiteLink[]
}

export interface MobileMenuProps {
  /** Link groups in display order. */
  groups: SiteLinkGroup[]
}

defineProps<MobileMenuProps>()

const route = useRoute()
const isOpen = shallowRef(false)

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false
  },
)
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogTrigger as-child>
      <UiButton variant="icon" aria-label="Open menu" button-class="-ml-3 sm:hidden">
        <Icon name="lucide:panel-left" class="size-[1.125rem]" aria-hidden="true" />
      </UiButton>
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 animate-appear bg-black/25 sm:hidden" />
      <DialogContent
        class="fixed inset-y-2 left-2 z-40 flex w-80 max-w-[calc(100vw-4rem)] animate-slide-in flex-col overflow-y-auto rounded-2xl border border-(--border-subtle) bg-(--surface-elevated) px-2 pb-3 focus:outline-none sm:hidden"
      >
        <DialogTitle class="sr-only">Menu</DialogTitle>
        <DialogDescription class="sr-only">Site pages</DialogDescription>

        <div class="flex items-center gap-1">
          <DialogClose as-child>
            <UiButton variant="icon" aria-label="Close menu">
              <Icon name="lucide:panel-left" class="size-[1.125rem]" aria-hidden="true" />
            </UiButton>
          </DialogClose>
          <SiteLogo />
        </div>

        <nav aria-label="Menu" class="flex flex-col">
          <section
            v-for="group in groups"
            :key="group.label"
            class="pt-3 last:mt-3 last:border-t last:border-(--border-subtle)"
          >
            <h2 class="px-3 py-1 text-sm font-medium text-(--ink-muted)">{{ group.label }}</h2>
            <NuxtLink
              v-for="link in group.links"
              :key="link.to"
              :to="link.to"
              exact-active-class="bg-(--accent-primary-soft) text-(--accent-primary)"
              class="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.9375rem]"
            >
              <Icon :name="link.icon" class="size-4 shrink-0" aria-hidden="true" />
              <span>{{ link.label }}</span>
            </NuxtLink>
          </section>
        </nav>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
