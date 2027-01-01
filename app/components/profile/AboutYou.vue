<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useAccountStore } from '~/stores/profile/account'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import { useProfileStore } from '~/stores/profile/profile'

const router = useRouter()
const accountStore = useAccountStore()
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
</script>

<template>
  <section aria-labelledby="about-you" class="divider flex max-w-xl flex-col gap-6">
    <h2 id="about-you" class="text-xl font-semibold tracking-tight">About you</h2>
    <form class="flex w-full flex-col items-start" @submit.prevent="saveDetails">
      <ProfileDetailFieldset
        v-model:name="name"
        v-model:place="place"
        v-model:age-range="ageRange"
      />
      <UiExpand>
        <div v-if="canSave">
          <UiButton data-action="save-details" type="submit" button-class="mt-5"
            >Save</UiButton
          >
        </div>
      </UiExpand>
    </form>
    <UiLabeledRow label="Delete profile" description="Removes everything from this device">
      <ProfileConfirmDialog
        title="Delete your profile?"
        description="Your name, your progress, the words you know and your words to practice will be removed from this device. You can't undo this."
        keep-label="Keep profile"
        confirm-label="Delete profile"
        :confirm="deleteProfile"
      >
        <UiButton data-action="delete-profile" variant="danger">Delete</UiButton>
      </ProfileConfirmDialog>
    </UiLabeledRow>
  </section>
</template>
