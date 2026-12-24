<script setup lang="ts">
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  // Sized in em, so a parent's font size scales the whole button.
  'inline-flex min-h-[2.75em] items-center justify-center gap-[0.5em] rounded-2xl transition disabled:cursor-not-allowed disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'raised bg-(--accent-fill) px-[1.5em] font-semibold text-(--accent-ink) hover:bg-(--accent-fill-hover)',
        secondary:
          'raised border border-(--border-subtle) bg-(--surface-subtle) px-[1.25em] text-(--ink-primary) hover:border-(--border-strong)',
        ghost:
          'min-h-11 px-3 text-[0.9375rem] text-(--ink-secondary) hover:text-(--ink-primary)',
        icon: 'min-h-9 min-w-9 press rounded-full text-(--ink-muted) hover:bg-(--hover-tint) hover:text-(--ink-primary) pointer-coarse:min-h-11 pointer-coarse:min-w-11',
        danger:
          'raised border border-(--border-subtle) bg-(--surface-subtle) px-[1.25em] text-(--error) hover:border-(--error)',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  },
)

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>

export interface ButtonProps {
  /** How much the control stands out. @default 'secondary' */
  variant?: ButtonVariant
  /** Route to open. The control is then a `<NuxtLink>`. @default undefined */
  to?: string
  /** Type of the `<button>`. @default 'button' */
  type?: 'button' | 'submit' | 'reset'
  /** Take the button out of use. @default false */
  disabled?: boolean
  /** Extra classes for the control. @default '' */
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
