<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'

import { usePreferences } from '~/composables/usePreferences'

export interface PreferenceListProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceListProps>(), { hasAccents: true })

const { showWordSlots, strictAccents, showTimer } = usePreferences()
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <UiSwitch
      data-action="switch-word-lengths"
      v-model="showWordSlots"
      label="Word lengths"
      description="Show how long each word is"
    />
    <UiSwitch
      v-if="hasAccents"
      data-action="switch-exact-accents"
      v-model="strictAccents"
      label="Exact accents"
      description="Typing e for é counts as a mistake"
    />
    <CollapsibleRoot>
      <CollapsibleTrigger
        data-action="show-more-settings"
        class="group flex press items-center gap-1.5 rounded-full bg-(--surface-subtle) py-1.5 pr-2.5 pl-3.5 text-sm text-(--ink-secondary) transition hover:text-(--ink-primary)"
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
        <div class="pt-5">
          <UiSwitch
            data-action="switch-timer"
            v-model="showTimer"
            label="Timer"
            description="Keep time while you practice a story"
          />
        </div>
      </CollapsibleContent>
    </CollapsibleRoot>
  </div>
</template>
