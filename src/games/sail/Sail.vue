<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  Flag,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Star,
} from 'lucide-vue-next'
import { prefs } from '../../system'
import { river, type Row } from './river'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ win: [score: number] }>()
const canvas = ref<HTMLCanvasElement>()
const phase = ref<'ready' | 'sailing' | 'paused' | 'won' | 'lost'>('ready')
const hearts = ref(3)
const stars = ref(0)
const passed = ref(0)
const lane = ref(0)
const length = 18
const approach = 1.45
const score = computed(() => 100 + 10 * (stars.value + hearts.value))
const label = computed(
  () =>
    ({
      ready: '出发',
      sailing: '暂停',
      paused: '继续',
      won: '再来一次',
      lost: '再试一次',
    })[phase.value],
)
const sailing = computed(() => phase.value === 'sailing')

// Each star is reachable from the previous one with at most one move.
function course(): Row[] {
  let star = 0
  return Array.from({ length }, (_, i) => {
    if (i > 0) {
      if (star === 0) star = Math.random() < 0.5 ? -1 : 1
      else if (i === 2 || Math.random() < 0.75) star = 0
    }
    const rocks = [-1, 0, 1].filter((x) => x !== star)
    if (i < 5 || i % 3 === 0) rocks.splice(Math.floor(Math.random() * 2), 1)
    return { star, rocks }
  })
}
let rows = course()
let draw: ReturnType<typeof river> | undefined
let frame = 0
let last = 0
let distance = 0
let x = 0
let flash = 0
let hit = false
let pointer: number | undefined
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function paint() {
  draw?.(
    rows,
    distance - approach,
    x,
    passed.value,
    flash,
    hit,
    prefs.animation && !reduced.matches,
  )
}
function pause() {
  if (!sailing.value) return
  cancelAnimationFrame(frame)
  pointer = undefined
  phase.value = 'paused'
}
function tick(now: number) {
  if (!sailing.value) return
  const dt = Math.min(0.06, Math.max(0, now - last) / 1000)
  last = now
  distance += dt * (0.73 + (0.36 * distance) / length)
  x += Math.max(-dt * 6, Math.min(dt * 6, lane.value - x))
  flash = Math.max(0, flash - dt)
  // Resolve each passing row exactly once, at the bow of the boat.
  if (passed.value < length && distance >= passed.value + approach) {
    const row = rows[passed.value++]
    const here = Math.round(x)
    hit = row.rocks.includes(here)
    if (hit) hearts.value--
    else if (here === row.star) stars.value++
    flash = hit || here === row.star ? 0.45 : 0
  }
  paint()
  if (!hearts.value) phase.value = 'lost'
  else if (distance >= length + approach) {
    phase.value = 'won'
    emit('win', score.value)
  } else frame = requestAnimationFrame(tick)
}
function play() {
  if (!props.active || document.hidden) return
  if (sailing.value) return pause()
  if (phase.value !== 'paused') {
    if (phase.value !== 'ready') rows = course()
    hearts.value = 3
    distance = flash = x = 0
    lane.value = stars.value = passed.value = 0
  }
  pointer = undefined
  phase.value = 'sailing'
  last = performance.now()
  frame = requestAnimationFrame(tick)
}
function move(by: number) {
  if (sailing.value) lane.value = Math.max(-1, Math.min(1, lane.value + by))
}
function steer(e: PointerEvent) {
  if (!sailing.value || !e.isPrimary || e.button > 0) return
  const el = canvas.value!
  if (e.type === 'pointerdown') {
    pointer = e.pointerId
    el.setPointerCapture(pointer)
  }
  if (pointer !== e.pointerId) return
  const rect = el.getBoundingClientRect()
  const dx = (e.clientX - rect.left - rect.width / 2) / rect.height
  lane.value = Math.abs(dx) < 0.115 ? 0 : Math.sign(dx)
}
function key(e: KeyboardEvent) {
  if (!props.active || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)
    return
  if (
    (e.target as HTMLElement)?.closest?.(
      'input,textarea,[contenteditable=true]',
    )
  )
    return
  const code = e.code
  if (code === 'Space') {
    e.preventDefault()
    if (!e.repeat) play()
  } else if (
    sailing.value &&
    ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)
  ) {
    e.preventDefault()
    if (!e.repeat) move(code === 'ArrowLeft' || code === 'KeyA' ? -1 : 1)
  }
}
watch(
  () => props.active,
  (active) => {
    if (!active) pause()
  },
)
onMounted(() => {
  draw = river(canvas.value!)
  paint()
  window.addEventListener('keydown', key)
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', pause)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', key)
  window.removeEventListener('blur', pause)
  document.removeEventListener('visibilitychange', pause)
})
</script>
<template>
  <div class="sail-game">
    <div class="voyage">
      <span class="lives" :aria-label="'耐久 ' + hearts">
        <Heart
          v-for="i in 3"
          :key="i"
          :size="18"
          :fill="i <= hearts ? '#ff6573' : '#dddfda'"
        />
      </span>
      <span class="route"
        ><i :style="{ width: (passed / length) * 100 + '%' }"></i
      ></span>
      <Flag :size="16" fill="#ff9069" />{{ passed }}/{{ length }}
      <span class="haul"><Star :size="18" fill="#ffd43f" />{{ stars }}</span>
    </div>
    <div class="valley">
      <canvas
        ref="canvas"
        width="320"
        height="178"
        aria-label="纸船漂流，点按河面或拖动切换左中右三条水道"
        @pointerdown="steer"
        @pointermove="steer"
        @lostpointercapture="pointer = undefined"
      ></canvas>
      <div v-if="!sailing && phase !== 'ready'" class="curtain">
        <div class="ticket" role="status">
          <strong>{{
            phase === 'won'
              ? '顺利靠岸！'
              : phase === 'lost'
                ? '纸船搁浅了'
                : '漂流暂停'
          }}</strong>
          <span v-if="phase === 'won'"
            >捡到 {{ stars }} 颗星星 · {{ score }} 分</span
          >
          <span v-else-if="phase === 'lost'"
            >漂过 {{ passed }} 段 · 跟着星星走更安全</span
          >
          <span v-else>星星和小船都在等你</span>
          <button @click="play">{{ label }}</button>
        </div>
      </div>
    </div>
    <div class="paddles">
      <button
        aria-label="向左"
        :disabled="!sailing || lane === -1"
        @click="move(-1)"
      >
        <ArrowLeft />
      </button>
      <button class="launch" @click="play">
        <Pause v-if="sailing" :size="17" /><RotateCcw
          v-else-if="phase === 'won' || phase === 'lost'"
          :size="17"
        /><Play v-else :size="17" fill="currentColor" />
        {{ label }}
      </button>
      <button
        aria-label="向右"
        :disabled="!sailing || lane === 1"
        @click="move(1)"
      >
        <ArrowRight />
      </button>
    </div>
    <p>点按或拖动换道，捡星星、躲礁石。<span>← → 移动，空格暂停。</span></p>
  </div>
</template>
<style scoped>
.sail-game {
  max-width: 700px;
  margin: auto;
  color: #233948;
  container-type: inline-size;
}
.voyage,
.lives,
.haul,
.paddles {
  display: flex;
  align-items: center;
}
.voyage {
  font-weight: bold;
  font-variant-numeric: tabular-nums;
  gap: 5px;
  margin-bottom: 9px;
  font-size: 14px;
}
.lives,
.haul {
  gap: 2px;
}
.haul {
  min-width: 42px;
  margin-left: 6px;
}
.route {
  flex: 1;
  height: 12px;
  border: 2px solid;
  border-radius: 6px;
  background: #d8e5ee;
  overflow: hidden;
  margin-left: 5px;
}
.route i {
  display: block;
  height: 100%;
  background: #56ce9e;
}
.valley {
  position: relative;
  aspect-ratio: 320 / 178;
  border: 2px solid #293447;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px #293447;
}
canvas {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  image-rendering: pixelated;
  touch-action: none;
  cursor: crosshair;
}
.curtain {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: #263a5f55;
}
.ticket {
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 8px;
  background: #fff8df;
  border: 2px solid;
  border-radius: 12px;
  box-shadow: 0 4px #293447;
  padding: 16px;
  font-size: 13px;
}
.ticket strong {
  font-size: 19px;
}
.paddles {
  gap: 10px;
  margin-top: 15px;
}
.sail-game button {
  gap: 5px;
  flex: 1;
  min-height: 43px;
  border: 2px solid #293447;
  border-radius: 10px;
  background: #d2eff9;
  box-shadow: 0 3px #293447;
  touch-action: manipulation;
  font-weight: bold;
}
.sail-game button:disabled {
  opacity: 0.56;
}
.sail-game button:active:not(:disabled) {
  box-shadow: none;
  transform: translateY(3px);
}
.paddles .launch,
.ticket button {
  background: #ffda7d;
  min-width: 110px;
}
.sail-game button:hover:not(:disabled) {
  filter: brightness(1.05);
}
p {
  margin: 12px 0 0;
  text-align: center;
  font-size: 13px;
}
@container (max-width: 530px) {
  .valley {
    aspect-ratio: 1.18;
  }
  p span {
    display: none;
  }
}
</style>
