<script setup lang="ts">
import { computed } from 'vue'
import type { Motion } from './motion'

const props = defineProps<{ motion: Motion; dog: boolean }>()
const f = computed(() => props.motion.frame)
const cx = computed(() => (props.dog ? 53 : 48))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const place = (x: number, y: number, s = 1, angle = 0) =>
  'translate(' +
  Math.round(x) +
  ' ' +
  Math.round(y) +
  ') rotate(' +
  angle +
  ') scale(' +
  s +
  ')'

// Each bite lifts from the dish, meets the opening mouth and settles back smaller.
const bites = computed(() => Math.max(0, Math.floor((f.value - 1) / 8)))
const beat = computed(() => f.value - 8 * bites.value)
const lift = computed(
  () => [0, 0, 0, 0, 0.1, 0.32, 0.72, 1, 1][beat.value] ?? 0,
)
const bowl = computed(() => {
  const scale =
    [0.5, 0.86, 1.05][f.value] ?? [1, 0.92, 0.6, 0.24][f.value - 32] ?? 1
  return place(cx.value, 132 - 19 * scale, scale)
})
const fish = computed(() => {
  const { mouthX, mouthY } = props.motion
  const index = bites.value
  const settle = index && beat.value < 4 ? (4 - beat.value) / 4 : 0
  const t = lift.value
  const size = [1, 0.75, 0.53][index] * (1 - 0.18 * t)
  const x = mix(cx.value + 10 * settle, mouthX + 12 * size, t)
  const y = mix(104 - 9 * settle, mouthY + 4, t) - 6 * Math.sin(Math.PI * t)
  return place(x - cx.value, y - 113, size, -6 + 23 * t + 13 * settle)
})
const pieces = computed(() => {
  const { mouthX, mouthY } = props.motion
  const index = bites.value
  return [2, 1, 0]
    .filter((i) => i >= index)
    .map((i) => {
      const t = i === index ? lift.value : 0
      const startX = [0, 14, -14][i]
      const x = mix(startX, mouthX - cx.value, t)
      const arc = props.dog ? 2 : 8
      const y =
        mix(i === 0 ? -14 : -7, mouthY - 110, t) - arc * Math.sin(t * Math.PI)
      return place(x, y, 1 - 0.48 * t, startX * 1.6 + t * 32)
    })
})
const crumbs = computed(() => {
  const n = beat.value
  if (!bites.value || bites.value > 3 || n < 1 || n > 6) return []
  return [-1, 1, -1, 1].map((sign, i) => {
    const x = cx.value + sign * (9 + n * (i < 2 ? 6 : 3))
    const y = 98 - n * (i < 2 ? 6 : 8) + n * n * 0.99
    return place(x, y, 1.25 - n * 0.13, n * (i + 2) * 8)
  })
})

const sleepFrame = computed(() => Math.max(f.value - 12, 0) % 36)
const bubble = computed(() => {
  const breath = (1 - Math.cos((sleepFrame.value * Math.PI) / 18)) / 2
  const size =
    Math.min(1, Math.max(0, (f.value - 7) / 5)) * (0.62 + 0.52 * breath)
  return place(
    props.motion.mouthX + 11 * size,
    props.motion.mouthY - 4 + 5 * size,
    size,
  )
})
const ball = computed(() => {
  const n = f.value
  // The dog pats it twice with one paw. The cat bats it over to the opposite paw.
  const t = Math.max(0, Math.min(1, (n - 4) / 8))
  const x = props.dog
    ? 7 + 4 * Math.cos((n * Math.PI) / 4)
    : 49 + 46 * Math.cos(t * Math.PI)
  const y =
    65 +
    Math.max(0, Math.abs(n - 8) - 4) * 12 -
    (props.dog ? 36 : 82) * 4 * t * (1 - t)
  return place(x, y, Math.min(1, (n + 1) / 2, (17 - n) / 2), 18 * n)
})

// Offset the particles so the silhouettes stay distinct on a 66 px pet.
const particles = computed(() => {
  const hearts = props.motion.action === 'pet'
  const pleased = props.motion.action === 'eat'
  const starts = hearts ? [0, 5, 10] : pleased ? [27, 29] : [0, 2, 4]
  const span = hearts ? 13 : pleased ? 7 : 13
  return starts.flatMap((start, i) => {
    const t = (f.value - start + 0.5) / span
    if (t <= 0 || t >= 1) return []
    const x = [94, 13, 111][i] + (i === 1 ? -7 : 6) * Math.sin(t * Math.PI)
    const y =
      (hearts ? [28, 39, 49] : pleased ? [39, 49] : [58, 65, 68])[i] -
      t * (hearts ? 39 : pleased ? 22 : 47)
    const scale = Math.min(1, t * 4, (1 - t) * 3) * (i === 2 ? 0.75 : 1)
    return [place(x, y, scale)]
  })
})
</script>
<template>
  <svg
    class="pet-effects"
    viewBox="0 0 124 132"
    fill="#452a3a"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <g v-if="motion.action === 'eat'" class="meal">
      <g :transform="bowl">
        <!-- Enamel dish, with food behind the rim. -->
        <path d="M-34-4h5v-3h58v3h5v10h-4v7h-5v4h-5v2h-40v-2h-5v-4h-5V6h-4Z" />
        <path fill="#ffe2b7" d="M-31-2h4v-2h54v2h4v6h-62Z" />
        <path fill="#a14c45" d="M-27 0h5v-2h44v2h5v3h-54Z" />
        <g v-if="motion.food === 'fish' && bites < 3" :transform="fish">
          <path
            fill="#163567"
            d="M-26-4h4v-4h8v-3h10v-4h11v5h5v4h5v2h2v-4h5v-2h5v8h-3v5h3v7h-6V8h-5V5h-5v3H6v4H-9V9h-10V6h-5V3h-3Z"
          />
          <path
            fill="#287fe4"
            d="M-23-3h4v-3h7v-2h11v-4h5v5h5v3h5v2h7v-3h5v2h-3v7h3v2h-5V3h-10v2H4v4H-7V6h-10V4h-6Z"
          />
          <path
            fill="#5edffe"
            d="M-23-2h4v-3h10v-1H6v3h5v3h10v-2h3v3h-7v1H9v2H2v3H-7V5h-10V3h-6Z"
          />
          <path fill="#ebffff" d="M-22 2h10v1H8v2H0v2h-7V5h-10V4h-5Z" />
          <path
            fill="#1467c7"
            d="M-7-5h3v3h-3ZM0-2h3v3H0Zm7-2h3v3H7ZM-9 2h4v2h-4Z"
          />
          <path fill="#122842" d="M-19-4h5v6h-5Z" />
          <path fill="white" d="M-18-4h2v2h-2Z" />
        </g>
        <template v-else-if="motion.food !== 'fish'">
          <g v-for="(at, i) in pieces" :key="i" :transform="at">
            <g v-if="motion.food === 'cookie'">
              <path d="M-11-6h4v-4H6v3h4V6H6v4H-7V6h-4Z" />
              <path fill="#cc7136" d="M-8-4h4v-4h8v3h4V4H4v4h-8V5h-4Z" />
              <path fill="#ffd47a" d="M-8-4h4v-4h8v3h3V2H3v3h-7V3h-4Z" />
              <path
                fill="#a35532"
                d="M-6-3h3v3h-3Zm4-3h3v3h-3Zm4 2h3v3H2ZM-4 1h6v3h-6Z"
              />
            </g>
            <g v-else>
              <path d="M-10-4h3v-4H5v3h4V6H5v3H-6V6h-4Z" />
              <path
                :fill="i % 2 ? '#b45831' : '#d6843f'"
                d="M-7-2h3v-3h7v3h3v6H2v2h-6V3h-3Z"
              />
              <path fill="#ffce72" d="M-6-2h3v-3h6v4h-5v2h-4Z" />
            </g>
          </g>
        </template>
        <path fill="#c54145" d="M-31 1h62v3h-4v7h-5v4h-44v-4h-5V4h-4Z" />
        <path fill="#ff7660" d="M-30 1h60v3h-6v4h-5v3h-42V8h-4V4h-3Z" />
        <path fill="#ffb584" d="M-30 0h60v3h-60Z" />
        <path
          fill="#fff3cd"
          d="M-25 4h8v3h-8ZM-7 5h5v2h4V5h5v5H4v2H2v2h-4v-2h-2v-2h-3Z"
        />
      </g>
      <g v-for="(at, i) in crumbs" :key="i" :transform="at">
        <path fill="#61334c" d="M-3-3h6v6h-6Z" />
        <path
          :fill="motion.food === 'fish' ? '#63dbff' : '#ffce72'"
          d="M-2-2h4v4h-4Z"
        />
      </g>
    </g>

    <g v-if="motion.action === 'sleep'">
      <g v-if="f >= 8" :transform="bubble">
        <path
          fill="#b9ecff"
          fill-opacity=".72"
          stroke="#396a99"
          stroke-width="2"
          d="M-10-6h4v-4H5v3h4v3h2v9H8v3H4v2H-6V7h-4Z"
        />
        <path fill="white" d="M-7-5h4v-2h5v3h-6v4h-3ZM4 4h3v2H4Z" />
      </g>
      <g
        v-if="f >= 12"
        :transform="
          place(
            97 + sleepFrame * 0.46,
            50 - sleepFrame * 1.22,
            Math.min(1, sleepFrame / 6, (36 - sleepFrame) / 7),
          )
        "
      >
        <path fill="#37537e" d="M-10-10h20v7H7v3H4v2h6v8h-20V3h3V0h3v-2h-6Z" />
        <path
          fill="#f3ffff"
          d="M-8-8H8v4H5v3H2v3h-3v2h9v4H-8V4h3V1h3v-3h3v-2h-9Z"
        />
      </g>
    </g>
    <g v-if="motion.action === 'play'" :transform="ball">
      <path d="M-13-7h5v-5H7v4h5V7H7v5H-8V7h-5Z" />
      <path fill="#fb5c67" d="M-10-5h4v-5H5v4h4V5H5v4H-6V5h-4Z" />
      <path fill="#ffdd70" d="M-10-4h5v2H5v-2h4v4H6v3H-6V0h-4Z" />
      <path fill="#fff6d0" d="M-6-8h6v3h-6Z" />
    </g>
    <g
      v-if="
        motion.action === 'wake' ||
        motion.action === 'pet' ||
        motion.action === 'eat'
      "
    >
      <g v-for="(at, i) in particles" :key="i" :transform="at">
        <g v-if="motion.action === 'pet'">
          <path
            fill="#903150"
            d="M-11-6h3v-4h6v3h4v-3h6v4h3v8H8v3H5v3H2v3h-4V8h-3V5h-3V2h-3Z"
          />
          <path
            fill="#ff6384"
            d="M-9-4h3v-3h3v3h6v-3h3v3h3v5H6v2H3v3H1v2h-2V6h-2V3h-3V1h-3Z"
          />
          <path fill="#ffe8ec" d="M-7-4h4v3h-4Z" />
        </g>
        <g v-else>
          <path
            fill="#aa5b27"
            d="M-2-12h4v5h2v3h3v2h5v4H7v2H4v3H2v5h-4V7h-2V4h-3V2h-5v-4h5v-2h3v-3h2Z"
          />
          <path
            fill="#ffdc54"
            d="M-1-8h2v5h2v2h5v2H3v2H1v5h-2V3h-2V1h-5v-2h5v-2h2Z"
          />
          <path fill="white" d="M-2-2h4v4h-4Z" />
        </g>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.pet-effects {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}
</style>
