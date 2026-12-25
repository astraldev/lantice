<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, useTemplateRef, watch } from 'vue'

import { DEMO_STORY } from '#shared/data/demo-phrases'
import { useConfetti } from '~/composables/page/useConfetti'
import { useDemoStore } from '~/practice/stores/demo'
import { useTypingStore } from '~/practice/stores/typing'
import { useSettingsStore } from '~/stores/profile/settings'

const { language, isCourseReady } = storeToRefs(useSettingsStore())
const demo = useDemoStore()
const typing = useTypingStore('demo')

const panelRef = useTemplateRef('panel')
const canvasRef = useTemplateRef('canvas')
const { celebrate } = useConfetti(panelRef)

// The page is built without the saved language and place. Hidden until they are read, so no other
// phrase flashes.
const contentClass = computed(() => (isCourseReady.value ? '' : 'invisible'))

function showLetter() {
  typing.peek()
  canvasRef.value?.focusInput()
}

function restart() {
  demo.restart()
  canvasRef.value?.focusInput()
}

// Runs again once the saved language and place are read.
watch([language, isCourseReady], demo.open, { immediate: true })

watch(
  () => typing.core.isCompleted,
  (completed) => {
    if (completed) {
      void celebrate({ particleCount: 45, spread: 60, startVelocity: 26 })
    }
  },
)
</script>

<template>
  <section ref="panel" data-view="typing-demo" aria-label="Try it" class="flex flex-col gap-5">
    <!-- Room for the longest phrase, so the box keeps its height from phrase to phrase. -->
    <div class="flex min-h-14 items-end justify-between gap-2 sm:min-h-7">
      <p
        data-view="demo-phrase"
        :class="contentClass"
        class="text-lg font-medium tracking-tight sm:text-base"
        aria-live="polite"
      >
        “{{ demo.phrase.sourceText }}”<template v-if="!demo.hasStarted">
          in {{ language.name }}</template
        >
      </p>
      <PopoverRoot>
        <PopoverTrigger as-child>
          <UiButton
            data-action="open-demo-credit"
            variant="icon"
            aria-label="About this story"
            button-class="-my-1.5 -mr-2 shrink-0"
          >
            <Icon name="lucide:info" class="size-4 text-(--ink-secondary)" />
          </UiButton>
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            data-view="demo-credit"
            side="top"
            align="end"
            :side-offset="6"
            class="z-30 flex max-w-72 origin-(--reka-popover-content-transform-origin) animate-grow flex-col gap-0.5 panel border border-(--border-subtle) px-4 py-3 text-sm text-(--ink-secondary) shadow-lg focus:outline-hidden data-[state=closed]:animate-shrink"
          >
            <a
              :href="DEMO_STORY.url"
              class="font-medium text-(--ink-primary) underline underline-offset-2"
              >{{ DEMO_STORY.title }}</a
            >
            <span>
              {{ DEMO_STORY.author }}, shortened and translated ·
              <a :href="DEMO_STORY.licenseUrl" class="underline underline-offset-2"
                >CC BY 4.0</a
              >
            </span>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
    </div>

    <PracticeTypingCanvas
      ref="canvas"
      :typing="typing"
      :class="contentClass"
      class="h-26 [scrollbar-width:none] overflow-y-auto sm:h-12"
      has-fixed-height
      :captures-tab="false"
      :has-hint="false"
      :language-label="language.name"
      :language-code="language.code"
      :dir="language.dir"
      @typed="typing.typeChar($event)"
      @peeked="showLetter"
    />

    <div class="flex gap-2 whitespace-nowrap">
      <UiButton
        data-action="show-demo-letter"
        button-class="max-sm:px-3"
        @mousedown.prevent
        @click="showLetter"
        >Show next letter</UiButton
      >
      <UiButton
        v-if="demo.hasStarted"
        data-action="restart-demo"
        button-class="max-sm:px-3"
        @mousedown.prevent
        @click="restart"
        >Start over</UiButton
      >
    </div>
    <p v-if="typing.core.isCompleted" class="sr-only" role="status">Correct</p>
  </section>
</template>
