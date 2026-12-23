<script setup lang="ts">
import {
  DitheringShapes,
  DitheringTypes,
  ShaderFitOptions,
  ShaderMount,
  ditheringFragmentShader,
} from '@paper-design/shaders'
import type { ShaderMountUniforms } from '@paper-design/shaders'
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'

import { readElementColors } from '~/utils/css-color'

const DITHER_CONFIG = {
  /** Animation speed when reduced motion is off. */
  speed: 0.12,
  /** Size of one dither block in CSS pixels. */
  pixelSize: 3,
}
/** Placement of each pattern inside its box. */
const SHAPE_UNIFORMS = {
  wave: { u_shape: DitheringShapes.wave, u_scale: 1.15, u_originY: 0.6, u_offsetY: 0.12 },
  sphere: { u_shape: DitheringShapes.sphere, u_scale: 0.96, u_originY: 0.5, u_offsetY: 0 },
  /** The same sphere, small enough to fit whole in a wide box. */
  sun: { u_shape: DitheringShapes.sphere, u_scale: 0.5, u_originY: 0.5, u_offsetY: 0 },
  ripple: { u_shape: DitheringShapes.ripple, u_scale: 0.7, u_originY: 0.5, u_offsetY: 0 },
  simplex: { u_shape: DitheringShapes.simplex, u_scale: 0.45, u_originY: 0.5, u_offsetY: 0 },
  dots: { u_shape: DitheringShapes.dots, u_scale: 0.42, u_originY: 0.5, u_offsetY: 0 },
  swirl: { u_shape: DitheringShapes.swirl, u_scale: 0.8, u_originY: 0.5, u_offsetY: 0 },
}

export type DitherShape = keyof typeof SHAPE_UNIFORMS

export interface DitherProps {
  /** Pattern to draw, in the element's text color on its background color. */
  shape: DitherShape
  /** Let the pattern drift. @default true */
  isMoving?: boolean
}

const props = withDefaults(defineProps<DitherProps>(), { isMoving: true })

const hostRef = useTemplateRef<HTMLDivElement>('host')
const shaderMount = shallowRef<ShaderMount | null>(null)
const reducedMotion = usePreferredReducedMotion()
const colorMode = useColorMode()
const speed = computed(() =>
  props.isMoving && reducedMotion.value !== 'reduce' ? DITHER_CONFIG.speed : 0,
)

function createUniforms(element: HTMLElement): ShaderMountUniforms {
  const colors = readElementColors(element)
  return {
    u_colorBack: colors.back,
    u_colorFront: colors.front,
    ...SHAPE_UNIFORMS[props.shape],
    u_type: DitheringTypes['4x4'],
    u_pxSize: DITHER_CONFIG.pixelSize,
    u_fit: ShaderFitOptions.cover,
    u_rotation: 0,
    u_originX: 0.5,
    u_offsetX: 0,
    u_worldWidth: 0,
    u_worldHeight: 0,
  }
}

function syncShaderColors() {
  const host = hostRef.value
  const mount = shaderMount.value
  if (!host || !mount) {
    return
  }
  const colors = readElementColors(host)
  mount.setUniforms({
    u_colorBack: colors.back,
    u_colorFront: colors.front,
  })
}

watch(speed, (value) => {
  shaderMount.value?.setSpeed(value)
})

watch(
  () => colorMode.value,
  () => {
    requestAnimationFrame(syncShaderColors)
  },
)

onMounted(() => {
  const host = hostRef.value
  if (!host) {
    return
  }

  try {
    shaderMount.value = new ShaderMount(
      host,
      ditheringFragmentShader,
      createUniforms(host),
      undefined,
      speed.value,
    )
  } catch {
    shaderMount.value = null
  }
})

onBeforeUnmount(() => {
  shaderMount.value?.dispose()
  shaderMount.value = null
})
</script>

<template>
  <div ref="host" class="pointer-events-none overflow-hidden" aria-hidden="true" />
</template>
