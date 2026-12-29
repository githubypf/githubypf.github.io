<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { prefs } from './system'
import StrawHat from './StrawHat.vue'
import { wearingHat } from './adventure'
import {
  PATTERNS,
  PATTERN_BUILD,
  BUILDS,
  TABBY,
  buildSprite,
  composeSit,
} from './vendor/pet'

const props = defineProps<{ closed?: boolean; dx?: number; dy?: number }>()
const canvas = ref<HTMLCanvasElement>()
const sprite = computed(() => {
  const i = prefs.coat
  return buildSprite(28, 31, () =>
    composeSit({ ...BUILDS[PATTERN_BUILD[i]], tabby: TABBY[i] }),
  )
})
watchEffect(() => {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  const p = PATTERNS[prefs.coat]
  const paint: Record<string, string> = {
    C: p.coat,
    K: p.mark,
    W: p.white,
    X: p.patch,
    I: p.inner,
    O: p.outline,
    H: '#fff6de',
    E: p.coat,
    N: p.nose,
  }
  ctx.clearRect(0, 0, 124, 132)
  // Tail behind the sitting sprite.
  for (const [x, y, w, h] of [
    [66, 104, 42, 13],
    [100, 91, 12, 22],
    [106, 78, 12, 18],
  ]) {
    ctx.fillStyle = p.outline
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6)
    ctx.fillStyle = p.coat
    ctx.fillRect(x, y, w, h)
  }
  ctx.fillStyle = p.mark
  ctx.fillRect(106, 78, 12, 7)
  sprite.value.grid.forEach((row, r) =>
    row.forEach((role, c) => {
      if (role === '.') return
      ctx.fillStyle = paint[role]
      ctx.fillRect(c * 4, r * 4, 4, 4)
    }),
  )
  for (const { cx, cy } of sprite.value.eyes) {
    ctx.fillStyle = '#322737'
    if (props.closed) {
      ctx.fillRect(cx - 7, cy, 14, 3)
      continue
    }
    ctx.fillRect(cx - 7, cy - 8, 14, 16)
    ctx.fillStyle = p.eye
    ctx.fillRect(cx - 6, cy - 6, 12, 13)
    ctx.fillStyle = '#191626'
    ctx.fillRect(cx - 4 + (props.dx || 0), cy - 6 + (props.dy || 0), 8, 12)
    ctx.fillStyle = '#fff'
    ctx.fillRect(cx - 4 + (props.dx || 0), cy - 5 + (props.dy || 0), 4, 4)
  }
  ctx.fillStyle = p.outline
  ctx.fillRect(47, 48, 2, 4)
  ctx.fillRect(42, 51, 5, 2)
  ctx.fillRect(49, 51, 5, 2)
})
</script>
<template>
  <span class="portrait" aria-hidden="true">
    <canvas ref="canvas" width="124" height="132"></canvas>
    <StrawHat class="hat" v-if="wearingHat" />
  </span>
</template>
<style scoped>
.portrait {
  position: relative;
  display: block;
}
canvas {
  width: 100%;
  display: block;
  image-rendering: pixelated;
}
.hat {
  position: absolute;
  width: 78%;
  left: 0;
  top: -19%;
  transform: rotate(-8deg);
}
</style>
