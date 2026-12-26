<script setup lang="ts">
import { computed } from 'vue'

import type { SiteLink, SiteLinkGroup } from '~/components/site/header/MobileMenu.vue'

const LEGAL_LINKS: SiteLink[] = [
  { label: 'Privacy', to: '/privacy', icon: 'lucide:shield' },
  { label: 'Terms', to: '/terms', icon: 'lucide:file-text' },
]

const PRIMARY_LINKS: SiteLink[] = [
  { label: 'Stories', to: '/practice', icon: 'lucide:book-open' },
  { label: 'Languages', to: '/languages', icon: 'lucide:languages' },
  { label: 'Dictionary', to: '/dictionary', icon: 'lucide:book-a' },
  { label: 'Profile', to: '/profile', icon: 'lucide:user' },
]
const SETTINGS_LINK: SiteLink = {
  label: 'Settings',
  to: '/settings',
  icon: 'lucide:settings',
}
const MENU_GROUPS: SiteLinkGroup[] = [
  { label: 'Practice', links: [...PRIMARY_LINKS, SETTINGS_LINK] },
  { label: 'About', links: LEGAL_LINKS },
]

const route = useRoute()

/** False on a page that shows a language control of its own. */
const showsPicker = computed(() => !route.meta.hasLanguageControl)
</script>

<template>
  <header
    class="mx-auto flex w-full max-w-5xl items-center gap-1 px-7.5 pt-4 sm:px-10.5 sm:pt-3 standalone:pt-6"
  >
    <SiteLogo />

    <!-- This group fills the row, so the links have room to slide when the picker comes or goes. -->
    <AnimeTransitionGroup
      :deps="[showsPicker]"
      :enter-animation="{
        opacity: { from: 0, to: 1 },
        x: { from: 16, to: 0 },
        delay: 160,
        duration: 350,
        ease: 'out(3)',
      }"
      class="relative flex flex-1 items-center justify-end max-md:hidden"
    >
      <nav key="links" aria-label="Primary" class="flex items-center">
        <UiButton
          v-for="link in PRIMARY_LINKS"
          :key="link.to"
          data-action="open-page"
          :data-value="link.to"
          variant="ghost"
          :to="link.to"
          exact-active-class="text-(--ink-primary) underline decoration-(--accent) underline-offset-8"
        >
          {{ link.label }}
        </UiButton>
      </nav>
      <div v-if="showsPicker" key="language" class="max-lg:hidden">
        <CourseLanguagePicker data-action="choose-site-language" />
      </div>
    </AnimeTransitionGroup>
    <SiteHeaderOfflineBadge class="px-2 max-md:ml-auto" />
    <div class="-mr-2 flex pointer-coarse:-mr-3">
      <UiButton
        data-action="open-page"
        :data-value="SETTINGS_LINK.to"
        variant="icon"
        :to="SETTINGS_LINK.to"
        :aria-label="SETTINGS_LINK.label"
        button-class="aria-[current=page]:text-(--accent) max-lg:hidden"
      >
        <Icon :name="SETTINGS_LINK.icon" class="size-4.5" />
      </UiButton>
      <SiteHeaderThemeToggle />
      <SiteHeaderMobileMenu :groups="MENU_GROUPS" :has-picker="showsPicker" />
    </div>
  </header>
</template>
