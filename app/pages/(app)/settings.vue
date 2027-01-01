<script setup lang="ts">
import { usePageSeo } from '~/composables/page/usePageSeo'
import { useProfileStore } from '~/stores/profile/profile'
import { useSettingsStore } from '~/stores/profile/settings'

const settings = useSettingsStore()
const profileStore = useProfileStore()

usePageSeo({
  title: 'Settings',
  description: 'Typing, look, sound, offline stories and device sync.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Settings" />

    <div data-stagger class="grid gap-x-16 gap-y-14 md:grid-cols-2 lg:gap-x-28">
      <ProfileSettingsCard title="Typing">
        <ProfilePreferenceList />
      </ProfileSettingsCard>

      <ProfileSettingsCard title="Look and sound">
        <ProfileSettingsAccentRow />
        <UiSwitch
          data-action="switch-effects"
          v-model="settings.hasEffects"
          label="Animations"
          description="Movement and confetti"
        />
        <ProfileSettingsSoundRow />
      </ProfileSettingsCard>

      <ProfileSettingsCard title="This device">
        <ProfileSettingsOfflineRow />
        <ProfileSettingsInstallRow />
      </ProfileSettingsCard>

      <ProfileSettingsCard title="Your progress">
        <SyncPanel />
        <UiLabeledRow label="Start over" description="Clears your stories and words">
          <ProfileConfirmDialog
            title="Reset your progress?"
            description="Your progress, the words you know and your words to practice will be removed from this device and the devices synced to it. Your name and preferences stay. You can't undo this."
            keep-label="Keep progress"
            confirm-label="Reset progress"
            :confirm="profileStore.resetProgress"
          >
            <UiButton data-action="reset-progress">Reset</UiButton>
          </ProfileConfirmDialog>
        </UiLabeledRow>
      </ProfileSettingsCard>
    </div>
  </div>
</template>
