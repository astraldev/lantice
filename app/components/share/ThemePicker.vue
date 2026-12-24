<script setup lang="ts">
import { useId } from 'vue'

import { createShareThemeStyle, SHARE_THEMES } from '~/utils/share-themes'
import type { ShareTheme } from '~/utils/share-themes'

const theme = defineModel<ShareTheme>({ required: true })

const groupName = useId()

const options = SHARE_THEMES.map((item: ShareTheme) => ({
  item,
  style: createShareThemeStyle(item),
}))
</script>

<template>
  <fieldset class="flex max-sm:-ml-1.5 sm:flex-col">
    <legend class="sr-only">Theme</legend>
    <label
      v-for="{ item, style } in options"
      :key="item.id"
      class="flex size-12 cursor-pointer items-center justify-center"
    >
      <input
        v-model="theme"
        type="radio"
        data-action="pick-theme"
        :data-value="item.id"
        :name="groupName"
        :value="item"
        :aria-label="item.label"
        class="peer sr-only"
      />
      <span
        :style="style"
        class="flex size-9 items-center justify-center rounded-full inset-ring inset-ring-(--border-subtle) outline-offset-2 outline-(--accent) transition-[outline] peer-checked:outline-2 peer-focus-visible:outline-3"
      >
        <Icon
          v-if="item.icon"
          :name="item.icon"
          class="size-4 text-(--share-accent)"
          aria-hidden="true"
        />
      </span>
    </label>
  </fieldset>
</template>
