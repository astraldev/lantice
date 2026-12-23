<script setup lang="ts">
import { useAccountStore } from '~/stores/account'
import { formatPracticePath } from '~/utils/practiceRoute'

definePageMeta({ layout: 'practice' })

const accountStore = useAccountStore()
const targetPath = accountStore.account
  ? formatPracticePath(accountStore.account.targetLanguage, accountStore.account.cefrLevel)
  : formatPracticePath('fr', 'A1')

await navigateTo(targetPath, { replace: true })
</script>

<template>
  <main id="main-content" class="flex flex-1 items-center justify-center p-6">
    <p class="text-base text-(--ink-secondary)">Opening practice session…</p>
  </main>
</template>
