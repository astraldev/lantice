<script setup lang="ts">
import { defaultWindow, useEventListener } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

export interface ScreenProps {
  /**
   * True while words are being typed. The page then fills a phone screen exactly and does not
   * scroll.
   */
  isTyping: boolean
}

const props = defineProps<ScreenProps>()

/**
 * Height of the open iPhone keyboard, in pixels. Android shortens the page itself, so this
 * stays 0 there.
 */
const keyboardInset = shallowRef(0)

const isKeyboardOpen = computed(() => props.isTyping && keyboardInset.value > 0)
const screenStyle = computed(() => ({ '--keyboard-inset': `${keyboardInset.value}px` }))

function measureKeyboard() {
  const viewport = defaultWindow?.visualViewport
  // Pinch zoom also shrinks the visual viewport, so a zoomed page says nothing about the
  // keyboard.
  if (!defaultWindow || !viewport || viewport.scale !== 1) {
    keyboardInset.value = 0
    return
  }
  const covered = defaultWindow.innerHeight - viewport.height - viewport.offsetTop
  keyboardInset.value = Math.max(0, Math.round(covered))
}

useEventListener(() => defaultWindow?.visualViewport, ['resize', 'scroll'], measureKeyboard)
</script>

<template>
  <div
    class="flex flex-1 flex-col compact:data-typing:h-[calc(100dvh-var(--keyboard-inset))] compact:data-typing:flex-none"
    :data-typing="isTyping || undefined"
    :data-keyboard-open="isKeyboardOpen || undefined"
    :style="screenStyle"
  >
    <slot name="header" />
    <main
      id="main-content"
      class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-7.5 py-8 sm:px-10.5 compact:min-h-0 compact:pt-4 compact:pb-3"
    >
      <slot />
    </main>
    <slot name="overlays" />
  </div>
</template>
