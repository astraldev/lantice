<script setup lang="ts">
import drawing from '~~/public/illustrations/reading-side.svg?raw'

import logo from '~/assets/icons/logo.svg?raw'

export interface PageImageProps {
  /** Large line of the picture. @default 'Language practice' */
  title?: string
  /** Line under it. @default '' */
  description?: string
}

const { title = 'Language practice', description = '' } = defineProps<PageImageProps>()

// The colors of the red theme in `share-themes.ts`. CSS variables do not work in this picture.
const CREAM = '#fcf8f1'
const pageStyle = { backgroundColor: '#ce3126', color: CREAM, fontFamily: 'Geom' }
const ART: Record<string, string> = { ink: '#24180c', paper: CREAM, accent: CREAM }

const drawingUrl = toUrl(
  drawing.replace(/var\(--art-(\w+)\)/g, (_, part) => ART[part] ?? 'none'),
)
const logoUrl = toUrl(logo.replace(/<style>.*<\/style>/, '').replaceAll('currentColor', CREAM))

/** The picture is drawn without a browser, so an image has to be a data URL. */
function toUrl(svg: string) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
</script>

<template>
  <div
    class="relative flex h-full w-full items-center justify-between p-18"
    :style="pageStyle"
  >
    <UiSquiggle :waves="4" class="absolute top-18 right-18 w-36 rotate-6" />
    <div class="flex h-full w-132 flex-col justify-between">
      <div class="flex items-center gap-4">
        <img :src="logoUrl" class="size-13" alt="" />
        <span class="text-4xl font-semibold">Lantice</span>
      </div>
      <div class="flex flex-col gap-5">
        <span class="text-7xl font-semibold tracking-tight">{{ title }}</span>
        <span class="text-3xl leading-snug">{{ description }}</span>
      </div>
    </div>
    <img :src="drawingUrl" class="mt-12 h-90 w-120" alt="" />
  </div>
</template>
