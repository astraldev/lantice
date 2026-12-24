<script setup lang="ts" generic="TValue extends string">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const selectVariants = cva('w-full appearance-none', {
  variants: {
    variant: {
      field: 'field pr-11 pl-4',
      ghost:
        'field-sizing-content min-h-11 rounded-2xl bg-transparent px-9 text-(--ink-secondary) transition-colors hover:bg-(--hover-tint) hover:text-(--ink-primary)',
    },
  },
})
const chevronVariants = cva(
  'pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-(--ink-secondary)',
  { variants: { variant: { field: 'right-4', ghost: 'right-3' } } },
)

interface SelectOption<TOption extends string = string> {
  /** Submitted value. */
  value: TOption
  /** Visible text. */
  label: string
}

interface SelectProps<TOption extends string> {
  /** Choices in display order. */
  options: SelectOption<TOption>[]
  /** Bordered field, or plain text that lights up under the pointer. @default 'field' */
  variant?: 'field' | 'ghost'
  /** Icon in front of a ghost select. @default '' */
  icon?: string
}

const model = defineModel<TValue>({ required: true })

const props = withDefaults(defineProps<SelectProps<TValue>>(), { variant: 'field', icon: '' })

const selectClass = computed(() => selectVariants({ variant: props.variant }))
const chevronClass = computed(() => chevronVariants({ variant: props.variant }))
</script>

<template>
  <span class="relative inline-flex">
    <Icon
      v-if="icon"
      :name="icon"
      class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--ink-secondary)"
      aria-hidden="true"
    />
    <select v-model="model" v-bind="$attrs" :class="selectClass">
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        class="bg-(--surface-elevated) text-(--ink-primary)"
      >
        {{ option.label }}
      </option>
    </select>
    <Icon name="lucide:chevron-down" :class="chevronClass" aria-hidden="true" />
  </span>
</template>
