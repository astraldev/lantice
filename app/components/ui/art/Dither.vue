<script setup lang="ts">
import {
  DitheringShapes,
  DitheringTypes,
  ShaderFitOptions,
  ShaderMount,
  ditheringFragmentShader,
} from '@paper-design/shaders'
import type { ShaderMountUniforms } from '@paper-design/shaders'
import { useElementVisibility, whenever } from '@vueuse/core'
import { computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'

import { createTimer } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'
import { readElementColors } from '~/utils/browser/css-color'

const DITHER_CONFIG = {
  /** Animation speed when effects are on. */
  speed: 0.12,
  /** Every frame repaints the page, and the pattern moves slowly enough for 12 a second. */
  frameRate: 12,
}
/** Placement of each pattern inside its box. */
const SHAPE_UNIFORMS = {
  wave: { u_shape: DitheringShapes.wave, u_scale: 1.15, u_originY: 0.6, u_offsetY: 0.12 },
  sphere: { u_shape: DitheringShapes.sphere, u_scale: 0.96, u_originY: 0.5, u_offsetY: 0 },
}

export interface DitherProps {
  /** Pattern to draw. The color is always the app's accent. */
  shape: keyof typeof SHAPE_UNIFORMS
}

const props = defineProps<DitherProps>()

const hostRef = useTemplateRef('host')
const canvasBoxRef = useTemplateRef('canvasBox')
let shaderMount: ShaderMount | undefined
let timer: ReturnType<typeof createTimer> | undefined
const settings = useSettingsStore()
const isVisible = useElementVisibility(hostRef)
const isMoving = computed(() => isVisible.value && !settings.isMotionReduced)

function readColorUniforms(element: HTMLElement) {
  const { back, front } = readElementColors(element)
  return { u_colorBack: back, u_colorFront: front }
}

function createUniforms(element: HTMLElement): ShaderMountUniforms {
  return {
    ...readColorUniforms(element),
    ...SHAPE_UNIFORMS[props.shape],
    u_type: DitheringTypes['4x4'],
    u_pxSize: 1,
    u_fit: ShaderFitOptions.cover,
    u_originX: 0.5,
  }
}

/**
 * Read the colors of the theme. Called after a theme change, when its color transition has
 * ended.
 */
function syncShaderColors() {
  const host = hostRef.value
  if (host) {
    shaderMount?.setUniforms(readColorUniforms(host))
  }
}

watch(isMoving, (value) => {
  if (value) {
    timer?.resume()
  } else {
    timer?.pause()
  }
})

/** Colors can be read only once the pattern is in the page, and a new page is built outside it. */
function startPattern() {
  const host = hostRef.value
  const canvasBox = canvasBoxRef.value
  if (!host || !canvasBox) {
    return
  }

  try {
    const mount = new ShaderMount(
      canvasBox,
      ditheringFragmentShader,
      createUniforms(host),
      undefined,
      0,
      0,
      1,
    )
    shaderMount = mount
    timer = createTimer({
      frameRate: DITHER_CONFIG.frameRate,
      autoplay: isMoving.value,
      onUpdate: ({ currentTime }) => {
        mount.setFrame(currentTime * DITHER_CONFIG.speed)
      },
    })
  } catch {
    // Without WebGL, no pattern is drawn.
  }
}

whenever(isVisible, startPattern, { once: true })

onBeforeUnmount(() => {
  timer?.revert()
  shaderMount?.dispose()
})
</script>

<template>
  <div
    ref="host"
    class="pointer-events-none overflow-hidden text-(--accent-fill) opacity-45 transition-colors duration-1"
    aria-hidden="true"
    @transitionend.self="syncShaderColors"
  >
    <!-- Drawn at a third of its size, one pixel per dot, and enlarged without smoothing. -->
    <div
      ref="canvasBox"
      class="size-1/3 origin-top-left scale-300 [image-rendering:pixelated]"
    />
  </div>
</template>
