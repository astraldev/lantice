<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })

export interface SwitchProps {
  /** Visible control label. */
  label: string
  /** Supporting line explaining what the switch changes. */
  description: string
}

const isOn = defineModel<boolean>({ required: true })

defineProps<SwitchProps>()

const switchId = useId()
</script>

<template>
  <div class="flex w-full items-center justify-between gap-4">
    <label :for="switchId" class="flex flex-col gap-0.5 text-base">
      <span class="font-medium">{{ label }}</span>
      <span class="text-(--ink-secondary)">{{ description }}</span>
    </label>
    <SwitchRoot
      :id="switchId"
      v-model="isOn"
      v-bind="$attrs"
      class="inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-(--border-strong) bg-(--border-strong) transition-colors data-[state=checked]:border-(--accent-fill) data-[state=checked]:bg-(--accent-fill)"
    >
      <SwitchThumb
        class="block size-6 translate-x-0.5 rounded-full bg-white shadow transition-transform duration-200 ease-overshoot data-[state=checked]:translate-x-6"
      />
    </SwitchRoot>
  </div>
</template>
