<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'

import { usePreferences } from '~/composables/usePreferences'

const { showTimer } = usePreferences()
</script>

<template>
  <CollapsibleRoot class="w-full rounded-2xl bg-(--surface-subtle)">
    <CollapsibleTrigger
      data-action="show-more-settings"
      class="group flex w-full items-center justify-between gap-2 px-4 py-3 text-(--ink-secondary) transition hover:text-(--ink-primary)"
    >
      More settings
      <Icon
        name="lucide:chevron-down"
        class="size-4 transition-transform group-data-[state=open]:rotate-180"
        aria-hidden="true"
      />
    </CollapsibleTrigger>
    <CollapsibleContent
      class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand"
    >
      <div class="px-4 pb-4">
        <UiSwitch
          data-action="switch-timer"
          v-model="showTimer"
          label="Timer"
          description="Keep time while you practice a story"
        />
      </div>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
