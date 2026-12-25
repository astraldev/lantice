<script setup lang="ts">
/** First choice of each list, which clears the field. */
const NOT_CHOSEN = { value: '', label: 'Choose' }

const PLACE_OPTIONS = [
  NOT_CHOSEN,
  ...['At home', 'At school', 'At work', 'On Duolingo', 'On the way', 'Somewhere else'].map(
    toOption,
  ),
]
const AGE_OPTIONS = [
  NOT_CHOSEN,
  ...[
    'Under 13',
    '13 to 17',
    '18 to 24',
    '25 to 34',
    '35 to 49',
    '50 to 64',
    '65 or over',
  ].map(toOption),
]

const name = defineModel<string>('name', { required: true })
/** Empty text while nothing is chosen. */
const place = defineModel<string>('place', { required: true })
/** Empty text while nothing is chosen. */
const ageRange = defineModel<string>('ageRange', { required: true })

function toOption(text: string) {
  return { value: text, label: text }
}
</script>

<template>
  <div class="grid w-full gap-5 sm:grid-cols-2">
    <label class="flex flex-col gap-2 sm:col-span-2">
      <span class="font-medium">Name</span>
      <input
        data-action="type-name"
        v-model="name"
        type="text"
        maxlength="40"
        autocomplete="given-name"
        class="field w-full px-4"
      />
    </label>
    <label class="flex flex-col gap-2">
      <span class="font-medium">Where you practice</span>
      <UiSelect data-action="choose-place" v-model="place" :options="PLACE_OPTIONS" />
    </label>
    <label class="flex flex-col gap-2">
      <span class="font-medium">Age</span>
      <UiSelect data-action="choose-age" v-model="ageRange" :options="AGE_OPTIONS" />
    </label>
  </div>
</template>
