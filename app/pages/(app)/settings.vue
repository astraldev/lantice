<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

interface SavedDetails {
  name: string
  place: string
  ageRange: string
}

const router = useRouter()
const accountStore = useAccountStore()

const name = ref('')
const place = ref('')
const ageRange = ref('')

const saved = computed<SavedDetails>(() => ({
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

useSeoMeta({
  title: 'Settings',
  description: 'Your details, typing preferences, and device sync.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Settings" />

    <div class="grid gap-x-16 gap-y-12 md:grid-cols-2 lg:gap-x-28">
      <SettingsCard title="About you" description="Saved only on this device.">
        <form class="flex w-full flex-col items-start gap-5" @submit.prevent="saveDetails">
          <ProfileDetailFields
            v-model:name="name"
            v-model:place="place"
            v-model:age-range="ageRange"
          />
          <UiButton type="submit" :disabled="!canSave">Save</UiButton>
        </form>
      </SettingsCard>

      <SettingsCard
        title="Other devices"
        description="Copy your progress to a phone or computer."
      >
        <SyncDialog />
      </SettingsCard>

      <SettingsCard title="Typing">
        <SettingsPreferenceList />
      </SettingsCard>

      <SettingsCard title="Your data" description="Everything is saved on this device only.">
        <SettingsDeleteDialog @confirmed="deleteProfile" />
      </SettingsCard>
    </div>
  </div>
</template>
