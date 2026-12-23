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
import { cn } from 'cn'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'

import { readElementColors } from '~/utils/cssColor'

const DITHER_CONFIG = {
  /** Base wave shader speed when reduced motion is off. */
  speed: 0.12,
  /** Bayer 4x4 dither block size in CSS pixels. */
  pixelSize: 3,
}

export interface DitherBandProps {
  /** Extra classes applied to the outer dither wrapper. @default '' */
  containerClass?: string
}

const props = withDefaults(defineProps<DitherBandProps>(), {
  containerClass: '',
})

const hostRef = useTemplateRef<HTMLDivElement>('host')
const shaderMount = shallowRef<ShaderMount | null>(null)
const reducedMotion = usePreferredReducedMotion()
const colorMode = useColorMode()

const wrapperClass = computed(() =>
  cn(
    'pointer-events-none relative h-28 w-full overflow-hidden bg-(--surface-page) dither-fade-mask text-(--accent-secondary) opacity-45 sm:h-36',
    props.containerClass,
  ),
)

function createUniforms(element: HTMLElement): ShaderMountUniforms {
  const colors = readElementColors(element)
  return {
    u_colorBack: colors.back,
    u_colorFront: colors.front,
    u_shape: DitheringShapes.wave,
    u_type: DitheringTypes['4x4'],
    u_pxSize: DITHER_CONFIG.pixelSize,
    u_fit: ShaderFitOptions.cover,
    u_scale: 1.15,
    u_rotation: 0,
    u_originX: 0.5,
    u_originY: 0.6,
    u_offsetX: 0,
    u_offsetY: 0.12,
    u_worldWidth: 0,
    u_worldHeight: 0,
  }
}

function syncShaderColors() {
  const host = hostRef.value
  const mount = shaderMount.value
  if (!host || !mount) return
  const colors = readElementColors(host)
  mount.setUniforms({
    u_colorBack: colors.back,
    u_colorFront: colors.front,
  })
}

watch(reducedMotion, (preference) => {
  shaderMount.value?.setSpeed(preference === 'reduce' ? 0 : DITHER_CONFIG.speed)
})

watch(
  () => colorMode.value,
  () => {
    requestAnimationFrame(syncShaderColors)
  },
)

onMounted(() => {
  const host = hostRef.value
  if (!host) return

  const speed = reducedMotion.value === 'reduce' ? 0 : DITHER_CONFIG.speed
  try {
    shaderMount.value = new ShaderMount(
      host,
      ditheringFragmentShader,
      createUniforms(host),
      undefined,
      speed,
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
  <div ref="host" :class="wrapperClass" aria-hidden="true" />
</template>
