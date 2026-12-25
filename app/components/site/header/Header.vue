<script setup lang="ts">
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
</script>

<template>
  <header
    class="mx-auto flex w-full max-w-5xl items-center gap-1 px-7.5 pt-4 sm:px-10.5 sm:pt-3 standalone:pt-6"
  >
    <SiteLogo />

    <nav aria-label="Primary" class="ml-auto flex items-center max-sm:hidden">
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
    <SiteHeaderOfflineBadge class="px-2 max-sm:ml-auto" />
    <div class="-mr-2 flex pointer-coarse:-mr-3">
      <UiButton
        data-action="open-page"
        :data-value="SETTINGS_LINK.to"
        variant="icon"
        :to="SETTINGS_LINK.to"
        :aria-label="SETTINGS_LINK.label"
        button-class="aria-[current=page]:text-(--accent) max-sm:hidden"
      >
        <Icon :name="SETTINGS_LINK.icon" class="size-4.5" />
      </UiButton>
      <SiteHeaderThemeToggle />
      <SiteHeaderMobileMenu :groups="MENU_GROUPS" />
    </div>
  </header>
</template>
