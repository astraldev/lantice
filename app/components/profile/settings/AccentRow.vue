<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

import { useSettingsStore } from '~/stores/profile/settings'
import { ACCENTS } from '~/utils/accents'

const settings = useSettingsStore()
</script>

<template>
  <UiLabeledRow label="Color">
    <RadioGroupRoot
      v-model="settings.accent"
      aria-label="Color"
      orientation="horizontal"
      class="-mr-1.5 flex gap-1"
    >
      <RadioGroupItem
        v-for="accent in ACCENTS"
        :key="accent.value"
        data-action="pick-accent"
        :data-value="accent.value"
        :value="accent.value"
        :aria-label="accent.label"
        class="group grid size-11 press place-items-center rounded-full"
      >
        <span
          :data-accent="accent.value"
          class="grid size-8 place-items-center rounded-full bg-(--accent-fill) text-(--accent-ink)"
        >
          <Icon
            name="lucide:check"
            class="size-5 opacity-0 group-data-[state=checked]:opacity-100"
          />
        </span>
      </RadioGroupItem>
    </RadioGroupRoot>
  </UiLabeledRow>
</template>
