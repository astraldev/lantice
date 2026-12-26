<script setup lang="ts">
import { TransitionExpand } from '@morev/vue-transitions'
import { computed } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'

/** Close to the `inOut(2)` easing of anime.js, whose own CSS version needs Safari 17.2. */
const EASING = 'cubic-bezier(0.45, 0, 0.55, 1)'

const settings = useSettingsStore()

const motion = computed(() => (settings.isMotionReduced ? 'disabled' : 'enabled'))
</script>

<template>
  <TransitionExpand :motion="motion" :duration="320" :easing="EASING">
    <slot />
  </TransitionExpand>
</template>
