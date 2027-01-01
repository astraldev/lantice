<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { usePageSeo } from '~/composables/page/usePageSeo'
import { useAccountStore } from '~/stores/profile/account'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import { useProfileStore } from '~/stores/profile/profile'
import { useSettingsStore } from '~/stores/profile/settings'

const router = useRouter()
const accountStore = useAccountStore()
const settings = useSettingsStore()
const pairedDevices = usePairedDevicesStore()
const profileStore = useProfileStore()

const name = ref('')
const place = ref('')
const ageRange = ref('')

const saved = computed(() => ({
  name: accountStore.account?.displayName ?? '',
  place: accountStore.account?.place ?? '',
  ageRange: accountStore.account?.ageRange ?? '',
}))
const canSave = computed(
  () =>
    name.value.trim() !== '' &&
    (name.value.trim() !== saved.value.name ||
      place.value !== saved.value.place ||
      ageRange.value !== saved.value.ageRange),
)

async function saveDetails() {
  const details = {
    displayName: name.value.trim(),
    place: place.value || undefined,
    ageRange: ageRange.value || undefined,
  }
  await accountStore.updateAccount(() => details)
}

async function deleteProfile() {
  // Otherwise a paired device would bring the profile back.
  pairedDevices.forgetAll()
  await profileStore.deleteProfile()
  await router.push('/')
}

// Watches each value, because saving a preference replaces the account and would clear unsaved
// text.
watch(
  [() => saved.value.name, () => saved.value.place, () => saved.value.ageRange],
  () => {
    name.value = saved.value.name
    place.value = saved.value.place
    ageRange.value = saved.value.ageRange
  },
  { immediate: true },
)

usePageSeo({
  title: 'Settings',
  description: 'Your details, preferences, and device sync.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Settings" />

    <div data-stagger class="grid gap-x-16 gap-y-12 md:grid-cols-2 lg:gap-x-28">
      <ProfileSettingsCard
        title="About you"
        description="Add your name and a little about you."
      >
        <form class="flex w-full flex-col items-start gap-5" @submit.prevent="saveDetails">
          <ProfileDetailFieldset
            v-model:name="name"
            v-model:place="place"
            v-model:age-range="ageRange"
          />
          <UiButton data-action="save-details" type="submit" :disabled="!canSave"
            >Save</UiButton
          >
        </form>
      </ProfileSettingsCard>

      <ProfileSettingsCard
        title="Other devices"
        description="Practice on your phone and your computer and pick up where you left off. Pair them once, and they catch up whenever both have Lantice open."
      >
        <SyncPanel />
      </ProfileSettingsCard>

      <ProfileSettingsCard title="Preferences">
        <ProfilePreferenceList>
          <UiSwitch
            data-action="switch-effects"
            v-model="settings.hasEffects"
            label="Effects"
            description="Play animations as you type, and confetti when you finish"
          />
          <UiSwitch
            data-action="switch-sounds"
            v-model="settings.hasSounds"
            label="Sounds"
            description="Play a bell when you finish a sentence"
          />
        </ProfilePreferenceList>
        <ProfileSettingsOfflineRow />
        <ProfileSettingsInstallRow />
      </ProfileSettingsCard>

      <ProfileSettingsCard
        title="Your data"
        description="Start your progress over, or delete your profile."
      >
        <div class="flex flex-wrap gap-3">
          <ProfileConfirmDialog
            title="Reset your progress?"
            description="Your progress, the words you know and your words to practice will be removed from this device and the devices synced to it. Your name and preferences stay. You can't undo this."
            keep-label="Keep progress"
            confirm-label="Reset progress"
            :confirm="profileStore.resetProgress"
          >
            <UiButton data-action="reset-progress">Reset progress</UiButton>
          </ProfileConfirmDialog>
          <ProfileConfirmDialog
            title="Delete your profile?"
            description="Your name, your progress, the words you know and your words to practice will be removed from this device. You can't undo this."
            keep-label="Keep profile"
            confirm-label="Delete profile"
            :confirm="deleteProfile"
          >
            <UiButton data-action="delete-profile" variant="danger">Delete profile</UiButton>
          </ProfileConfirmDialog>
        </div>
      </ProfileSettingsCard>
    </div>
  </div>
</template>
