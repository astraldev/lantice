<script setup lang="ts">
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl text-base transition disabled:cursor-not-allowed disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'raised bg-(--accent-fill) px-6 font-semibold text-(--accent-ink) hover:bg-(--accent-fill-hover)',
        secondary:
          'raised border border-(--border-subtle) bg-(--surface-subtle) px-5 text-(--ink-primary) hover:border-(--border-strong)',
        ghost: 'px-3 text-[0.9375rem] text-(--ink-secondary) hover:text-(--ink-primary)',
        icon: 'min-h-9 min-w-9 rounded-full text-(--ink-muted) hover:bg-(--hover-tint) hover:text-(--ink-primary) pointer-coarse:min-h-11 pointer-coarse:min-w-11',
        danger:
          'raised border border-(--border-subtle) bg-(--surface-subtle) px-5 text-(--error) hover:border-(--error)',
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
