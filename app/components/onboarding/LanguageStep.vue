<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

const languageVariants = cva(
  'flex h-full w-full cursor-pointer flex-col items-center gap-4 rounded-2xl border px-3 py-7 text-center transition-colors',
  {
    variants: {
      selected: {
        true: 'border-(--accent-primary) bg-(--accent-primary-soft)',
        false:
          'border-(--border-subtle) bg-(--surface-elevated) hover:border-(--border-strong)',
      },
    },
  },
)

export interface LanguageStepProps {
  /** Code of the chosen language, or an empty string. */
  selectedCode: string
}

const emit = defineEmits<{
  selected: [code: string]
}>()

const props = defineProps<LanguageStepProps>()

const languages = computed(() =>
  SUPPORTED_LANGUAGES.filter((entry) => entry.available).map((entry) => ({
    ...entry,
    isSelected: entry.code === props.selectedCode,
    buttonClass: languageVariants({ selected: entry.code === props.selectedCode }),
  })),
)

function handleSelect(code: string) {
  emit('selected', code)
}
</script>

<template>
  <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
    <li v-for="item in languages" :key="item.code">
      <button
        type="button"
        :aria-pressed="item.isSelected"
        :class="item.buttonClass"
        @click="handleSelect(item.code)"
      >
        <span
          class="flex size-16 items-center justify-center rounded-full bg-(--accent-primary-soft) text-2xl font-medium text-(--accent-primary)"
          :lang="item.code"
          aria-hidden="true"
        >
          {{ item.monogram }}
        </span>
        <span class="flex flex-col">
          <span class="text-lg font-medium" :lang="item.code">{{ item.nativeName }}</span>
          <span class="text-(--ink-secondary)">{{ item.name }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>
