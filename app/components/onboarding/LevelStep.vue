<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, useId } from 'vue'
import type { CefrLevelDescriptor, LanguageCatalogEntry } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

const DIFFICULTY_TIERS = [1, 2, 3, 4] as const

const levelCardVariants = cva(
  'flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)',
  {
    variants: {
      selected: {
        true: 'border-(--accent-primary) bg-(--accent-primary-soft)',
        false: 'border-(--border-subtle) bg-(--surface-elevated)',
      },
      available: {
        true: 'cursor-pointer hover:border-(--border-strong)',
        false: 'cursor-not-allowed bg-(--surface-page) opacity-45',
      },
    },
  },
)

const tierBarVariants = cva('w-1 rounded-full transition-colors', {
  variants: {
    active: {
      true: 'bg-(--accent-primary)',
      false: 'bg-(--border-subtle)',
    },
    height: {
      1: 'h-2',
      2: 'h-3',
      3: 'h-4',
      4: 'h-5',
    },
  },
})

export interface LevelStepProps {
  /** Selected target language catalog entry. */
  language: LanguageCatalogEntry
  /** Available CEFR proficiency levels. */
  levels: CefrLevelDescriptor[]
  /** Currently selected CEFR level. */
  selectedLevel: CefrLevel | ''
  /** Optional local profile display name. */
  displayName: string
  /** Disables submission while saving or before a level is chosen. */
  canSubmit: boolean
}

const emit = defineEmits<{
  selected: [level: CefrLevel]
  'update:displayName': [value: string]
  submitted: []
}>()

const props = defineProps<LevelStepProps>()

const nameInputId = useId()

const levelCards = computed(() =>
  props.levels.map((item) => ({
    ...item,
    isSelected: props.selectedLevel === item.code,
    buttonClass: levelCardVariants({
      selected: props.selectedLevel === item.code,
      available: item.available,
    }),
    bars: DIFFICULTY_TIERS.map((step) => ({
      step,
      barClass: tierBarVariants({ active: step <= item.tier, height: step }),
    })),
  })),
)

const submitLabel = computed(() => {
  if (!props.selectedLevel) return `Start ${props.language.name}`
  return `Start ${props.language.name} ${props.selectedLevel}`
})

function handleSelect(level: CefrLevel) {
  emit('selected', level)
}

function onNameInput(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return
  emit('update:displayName', target.value)
}

function handleSubmit() {
  emit('submitted')
}
</script>

<template>
  <section aria-label="Choose a proficiency level" class="flex flex-col gap-8">
    <header class="flex flex-col gap-2">
      <div class="flex items-center gap-3 text-base">
        <span class="font-medium text-(--accent-primary)">{{ language.nativeName }}</span>
        <NuxtLink
          to="/onboarding"
          class="text-(--ink-muted) underline-offset-4 hover:text-(--ink-primary) hover:underline"
        >
          Change
        </NuxtLink>
      </div>

      <h1 class="text-3xl font-medium tracking-tight sm:text-4xl">Pick your starting level</h1>
      <p class="text-base text-(--ink-secondary)">
        Start where sentences feel readable enough to translate word by word.
      </p>
    </header>

    <ul class="flex flex-col gap-2.5">
      <li v-for="item in levelCards" :key="item.code">
        <button
          type="button"
          :disabled="!item.available"
          :aria-pressed="item.isSelected"
          :class="item.buttonClass"
          @click="handleSelect(item.code)"
        >
          <span class="flex items-center gap-3.5">
            <span class="flex h-5 items-end gap-0.5" aria-hidden="true">
              <span v-for="bar in item.bars" :key="bar.step" :class="bar.barClass" />
            </span>

            <span class="flex flex-col">
              <span class="text-base font-medium text-(--ink-primary)">
                {{ item.code }} · {{ item.label }}
              </span>
              <span class="text-base text-(--ink-secondary)">{{ item.summary }}</span>
            </span>
          </span>

          <Icon
            v-if="item.isSelected"
            name="lucide:check"
            class="size-5 shrink-0 text-(--accent-primary)"
            aria-hidden="true"
          />
          <span v-else-if="!item.available" class="shrink-0 text-base text-(--ink-muted)">
            Soon
          </span>
        </button>
      </li>
    </ul>

    <div
      class="flex flex-col gap-4 border-t border-(--border-subtle) pt-6 sm:flex-row sm:items-end"
    >
      <div class="flex flex-1 flex-col gap-1.5">
        <label :for="nameInputId" class="text-base text-(--ink-secondary)">
          Name (optional)
        </label>
        <input
          :id="nameInputId"
          :value="displayName"
          type="text"
          maxlength="40"
          placeholder="Learner"
          class="min-h-11 rounded-lg border border-(--border-subtle) bg-(--surface-elevated) px-3.5 text-base text-(--ink-primary) placeholder:text-(--ink-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-primary)"
          @input="onNameInput"
        />
      </div>

      <UiButton
        variant="primary"
        :disabled="!canSubmit"
        button-class="w-full shrink-0 sm:w-auto"
        @click="handleSubmit"
      >
        <span>{{ submitLabel }}</span>
        <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
      </UiButton>
    </div>
  </section>
</template>
