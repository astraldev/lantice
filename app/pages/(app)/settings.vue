<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

const router = useRouter()
const accountStore = useAccountStore()

const nameDraft = ref('')
const savedName = computed(() => accountStore.account?.displayName ?? '')
const canSaveName = computed(() => {
  const name = nameDraft.value.trim()
  return name !== '' && name !== savedName.value
})

async function saveName() {
  await accountStore.updateAccount({ displayName: nameDraft.value.trim() })
}

async function deleteProfile() {
  await accountStore.deleteAccount()
  await router.push('/')
}

watch(
  savedName,
  (name) => {
    nameDraft.value = name
  },
  { immediate: true },
)

useSeoMeta({
  title: 'Settings',
  description: 'Your name, typing preferences, and device sync.',
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Settings" />

    <div class="grid gap-4 md:grid-cols-2">
      <SettingsCard title="Name" description="Only shown on this device.">
        <form class="flex w-full gap-3" @submit.prevent="saveName">
          <input
            v-model="nameDraft"
            type="text"
            aria-label="Name"
            maxlength="40"
            autocomplete="given-name"
            class="field w-full min-w-0 px-4"
          />
          <UiButton type="submit" :disabled="!canSaveName">Save</UiButton>
        </form>
      </SettingsCard>

      <SettingsCard
        title="Other devices"
        description="Copy your progress to a phone or computer."
      >
        <SyncDialog />
      </SettingsCard>

      <SettingsCard title="Typing" description="How stories check and show words.">
        <SettingsPreferenceList />
      </SettingsCard>

      <SettingsCard title="Your data" description="Everything is saved on this device only.">
        <SettingsDeleteDialog @confirmed="deleteProfile" />
      </SettingsCard>
    </div>
  </div>
</template>
