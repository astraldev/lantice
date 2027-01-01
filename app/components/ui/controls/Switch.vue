<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })

export interface SwitchProps {
  /** Visible control label. */
  label: string
  /** One short line, when the name does not say enough. @default '' */
  description?: string
}

const isOn = defineModel<boolean>({ required: true })

withDefaults(defineProps<SwitchProps>(), { description: '' })

const switchId = useId()
</script>

<template>
  <UiLabeledRow :label="label" :description="description" :control-id="switchId">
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
  </UiLabeledRow>
</template>
