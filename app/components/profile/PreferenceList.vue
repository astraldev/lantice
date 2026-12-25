<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import { useTemplateRef } from 'vue'

import { useAnimatedHeight } from '~/composables/useAnimatedHeight'
import { usePreferences } from '~/composables/usePreferences'

export interface PreferenceListProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceListProps>(), { hasAccents: true })

const { showWordSlots, strictAccents, showTimer } = usePreferences()

useAnimatedHeight(useTemplateRef('content'))
</script>

<template>
  <div class="w-full">
    <div ref="content" class="flex w-full flex-col gap-5">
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
      <CollapsibleRoot v-slot="{ open }" class="flex flex-col gap-5">
        <CollapsibleTrigger
          data-action="show-more-settings"
          class="flex items-center gap-1.5 self-start text-(--ink-secondary) transition hover:text-(--ink-primary)"
        >
          More settings
          <Icon
            name="lucide:chevron-down"
            class="size-4 transition-transform"
            :class="open && 'rotate-180'"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent class="flex flex-col gap-5">
          <UiSwitch
            data-action="switch-timer"
            v-model="showTimer"
            label="Timer"
            description="Keep time while you practice a story"
          />
        </CollapsibleContent>
      </CollapsibleRoot>
    </div>
  </div>
</template>
