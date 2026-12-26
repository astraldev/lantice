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
import { shallowRef } from 'vue'

import { useLanguageChange } from '~/composables/course/useLanguageChange'
import { useCloseWatcher } from '~/composables/page/useCloseWatcher'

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
  /** Shows the language control above the links. */
  hasPicker: boolean
}

defineProps<MobileMenuProps>()

const isOpen = shallowRef(false)

useCloseWatcher(isOpen)
useLanguageChange(() => {
  isOpen.value = false
})
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogTrigger as-child>
      <UiButton
        data-action="open-menu"
        variant="icon"
        aria-label="Open menu"
        button-class="lg:hidden"
      >
        <Icon name="lucide:panel-right" class="size-4.5" />
      </UiButton>
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-30 animate-appear bg-black/25 backdrop-blur data-[state=closed]:animate-disappear lg:hidden"
      />
      <DialogContent
        class="fixed inset-y-2 right-4.5 z-40 flex w-80 max-w-[calc(100vw-4rem)] animate-slide-in flex-col overflow-y-auto panel px-4 pb-3 focus:outline-none data-[state=closed]:animate-slide-out lg:hidden standalone:inset-y-4"
      >
        <DialogTitle class="sr-only">Menu</DialogTitle>
        <DialogDescription class="sr-only">Site pages</DialogDescription>

        <div class="flex items-center justify-between pt-2 pl-3">
          <DialogClose as-child>
            <SiteLogo />
          </DialogClose>
          <DialogClose as-child>
            <UiButton data-action="close-menu" variant="icon" aria-label="Close menu">
              <Icon name="lucide:panel-right" class="size-4.5" />
            </UiButton>
          </DialogClose>
        </div>

        <div v-if="hasPicker" class="mt-3">
          <CourseLanguagePicker data-action="choose-menu-language" />
        </div>
        <nav aria-label="Menu" class="flex flex-col">
          <section
            v-for="group in groups"
            :key="group.label"
            class="pt-3 last:mt-3 last:divider last:before:mb-3 last:before:ml-3"
          >
            <h2 class="px-3 py-1 text-sm font-medium text-(--ink-muted)">{{ group.label }}</h2>
            <DialogClose v-for="link in group.links" :key="link.to" as-child>
              <NuxtLink
                data-action="open-menu-page"
                :data-value="link.to"
                :to="link.to"
                exact-active-class="bg-(--accent-soft) text-(--accent)"
                class="flex min-h-11 items-center gap-3 rounded-xl px-3 text-control"
              >
                <Icon :name="link.icon" class="size-4 shrink-0" />
                <span>{{ link.label }}</span>
              </NuxtLink>
            </DialogClose>
          </section>
        </nav>

        <SiteFooterCredit class="mt-auto px-3 pt-6 pb-3 text-sm text-(--ink-secondary)" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
