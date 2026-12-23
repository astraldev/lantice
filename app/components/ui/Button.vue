<script setup lang="ts">
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary) disabled:cursor-not-allowed disabled:opacity-40',
  {
    variants: {
      variant: {
        primary:
          'bg-(--accent-primary) px-6 py-2.5 font-semibold text-(--accent-ink) hover:opacity-90',
        secondary:
          'border border-(--border-subtle) bg-(--surface-elevated) px-6 py-2.5 text-(--ink-primary) hover:border-(--border-strong)',
        ghost:
          'px-2.5 text-(--ink-secondary) hover:bg-(--surface-subtle) hover:text-(--ink-primary)',
        icon: 'min-w-11 text-(--ink-secondary) hover:bg-(--surface-subtle) hover:text-(--ink-primary)',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  },
)

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>

export interface ButtonProps {
  /** Visual hierarchy of the control. @default 'secondary' */
  variant?: ButtonVariant
  /** Optional route path; renders `<NuxtLink>` when provided. @default undefined */
  to?: string
  /** Native HTML button type when rendered as `<button>`. @default 'button' */
  type?: 'button' | 'submit' | 'reset'
  /** Disables interaction on button controls. @default false */
  disabled?: boolean
  /** Extra classes merged onto the rendered control. @default '' */
  buttonClass?: string
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'secondary',
  to: undefined,
  type: 'button',
  disabled: false,
  buttonClass: '',
})

const resolvedClass = computed(() =>
  cn(buttonVariants({ variant: props.variant }), props.buttonClass),
)
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="resolvedClass" v-bind="$attrs">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :disabled="disabled" :class="resolvedClass" v-bind="$attrs">
    <slot />
  </button>
</template>
