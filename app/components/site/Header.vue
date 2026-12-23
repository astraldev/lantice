<script setup lang="ts">
import type { SiteLink, SiteLinkGroup } from '~/components/site/MobileMenu.vue'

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
const MENU_GROUPS: SiteLinkGroup[] = [
  { label: 'Practice', links: PRIMARY_LINKS },
  { label: 'About', links: LEGAL_LINKS },
]
</script>

<template>
  <header class="mx-auto flex w-full max-w-5xl items-center gap-1 px-5 pt-2 sm:px-8 sm:pt-3">
    <SiteMobileMenu :groups="MENU_GROUPS" />
    <SiteLogo />

    <nav aria-label="Primary" class="ml-auto flex items-center max-sm:hidden">
      <UiButton
        v-for="link in PRIMARY_LINKS"
        :key="link.to"
        variant="ghost"
        :to="link.to"
        exact-active-class="text-(--ink-primary) underline decoration-(--accent-primary) underline-offset-8"
      >
        {{ link.label }}
      </UiButton>
    </nav>
    <div class="-mr-3 max-sm:ml-auto">
      <SiteThemeToggle />
    </div>
  </header>
</template>
