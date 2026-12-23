<script setup lang="ts">
defineOptions({ inheritAttrs: false })

export interface SelectOption {
  /** Submitted value. */
  value: string
  /** Visible text. */
  label: string
}

export interface SelectProps {
  /** Choices in display order. */
  options: SelectOption[]
}

const model = defineModel<string>({ required: true })

defineProps<SelectProps>()
</script>

<template>
  <span class="relative inline-flex">
    <select
      v-model="model"
      v-bind="$attrs"
      class="field w-full cursor-pointer appearance-none pr-11 pl-4"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <Icon
      name="lucide:chevron-down"
      class="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-(--ink-secondary)"
      aria-hidden="true"
    />
  </span>
</template>
