<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { usePageSeo } from '~/composables/usePageSeo'
import { useAccountStore } from '~/stores/profile/account'
import { useEffectsStore } from '~/stores/profile/effects'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'

const router = useRouter()
const accountStore = useAccountStore()
const effects = useEffectsStore()
const pairedDevices = usePairedDevicesStore()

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
  await accountStore.updateAccount({
    displayName: name.value.trim(),
    place: place.value || undefined,
    ageRange: ageRange.value || undefined,
  })
}

async function deleteProfile() {
  // Otherwise a paired device would bring the profile back.
  pairedDevices.forgetAll()
  await accountStore.deleteAccount()
  await router.push('/')
}

// Watched one by one, so changing a typing preference keeps unsaved text here.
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
          <ProfileDetailFields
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
        <ProfilePreferenceList />
        <UiSwitch
          data-action="switch-effects"
          v-model="effects.isEnabled"
          label="Effects"
          description="Play animations as you type, and confetti when you finish"
        />
        <ProfileInstallRow />
        <ProfileMoreSettings />
      </ProfileSettingsCard>

      <ProfileSettingsCard
        title="Your data"
        description="Start your progress over, or delete your profile."
      >
        <div class="flex flex-wrap gap-3">
          <ProfileResetDialog @confirmed="accountStore.resetProgress" />
          <ProfileDeleteDialog @confirmed="deleteProfile" />
        </div>
      </ProfileSettingsCard>
    </div>
  </div>
</template>
