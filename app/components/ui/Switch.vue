<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useId } from 'vue'

export interface SwitchProps {
  /** Controlled switch state. */
  modelValue: boolean
  /** Visible control label. */
  label: string
  /** Supporting line explaining what the switch changes. */
  description: string
}

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

defineProps<SwitchProps>()

const switchId = useId()

function onValueChange(value: boolean) {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="flex items-center justify-between gap-4">
    <label :for="switchId" class="flex flex-col gap-0.5 text-base">
      <span class="font-medium">{{ label }}</span>
      <span class="text-(--ink-secondary)">{{ description }}</span>
    </label>
    <SwitchRoot
      :id="switchId"
      :model-value="modelValue"
      class="inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-(--border-strong) bg-(--surface-subtle) transition-colors data-[state=checked]:border-(--accent-primary) data-[state=checked]:bg-(--accent-primary)"
      @update:model-value="onValueChange"
    >
      <SwitchThumb
        class="block size-6 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-6"
      />
    </SwitchRoot>
  </div>
</template>
