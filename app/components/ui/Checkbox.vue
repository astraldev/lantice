<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="flex min-h-11 cursor-pointer items-center gap-3">
    <span class="relative grid size-6 shrink-0 place-items-center">
      <input
        v-model="model"
        type="checkbox"
        class="peer absolute inset-0 cursor-pointer appearance-none rounded-[9px] border border-(--border-strong) bg-(--surface-elevated) transition-colors checked:border-transparent checked:bg-(--accent-fill)"
      />
      <Icon
        name="lucide:leaf"
        class="pointer-events-none relative size-3.5 scale-50 text-(--accent-ink) opacity-0 transition duration-200 ease-overshoot peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </span>
    <slot />
  </label>
</template>
