<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Check, Play, Square, Eraser } from 'lucide-vue-next'
import { prefs } from '../../system'
import Bay from '../../scenery/Bay.vue'
import { ascent, lifetime, paint, tints, type Bloom } from './sparks'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ stamp: [] }>()
const flowers = [
  [
    '花火',
    'M8 0h2v5H8ZM8 13h2v5H8ZM0 8h5v2H0Zm13 0h5v2h-5ZM2 2h2v2h2v2H4V4H2Zm10 2h2V2h2v2h-2v2h-2ZM2 14h2v-2h2v2H4v2H2Zm10-2h2v2h2v2h-2v-2h-2ZM7 7h4v4H7Z',
  ],
  ['心愿', 'M1 4h2V2h4v2h4V2h4v2h2v6h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1Z'],
  ['星芒', 'M8 0h2v3h2v3h6v2h-2v2h-2v3h1v4h-3v-2H6v2H3v-4h1v-3H2V8H0V6h6V3h2Z'],
]
const shape = ref(0),
  color = ref(0),
  canvas = ref<HTMLCanvasElement>()
const playing = ref(false),
  message = ref('')
const media = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(media.matches),
  hidden = ref(document.hidden)
const active = computed(() => props.active && !hidden.value)
const still = computed(() => !prefs.animation || reduced.value)
const visibility = () => (hidden.value = document.hidden)
const motion = () => (reduced.value = media.matches)

// Keep the lake and the overlay in the same 512 × 288 coordinate system.
const preview: Bloom[] = [
  { x: 152, y: 82, radius: 36, shape: 0, color: 3, start: 0 },
  { x: 350, y: 80, radius: 42, shape: 1, color: 0, start: 0 },
]
let ctx: CanvasRenderingContext2D | null
let frame = 0,
  lastDraw = 0,
  stamped = false
let blooms: Bloom[] = []
function reset() {
  cancelAnimationFrame(frame)
  frame = 0
  blooms = []
  playing.value = false
  message.value = ''
  ctx?.clearRect(0, 0, 512, 288)
}
function welcome() {
  reset()
  if (active.value && ctx)
    for (const b of preview) paint(ctx, b, ascent + 840, true)
}
function render(now: number) {
  if (!ctx || !active.value) return
  frame = 0
  blooms = blooms.filter((b) => still.value || now - b.start < lifetime)
  ctx.clearRect(0, 0, 512, 288)
  for (const b of blooms) {
    const age = still.value ? ascent + 840 : Math.max(0, now - b.start)
    if (b.start > now && !still.value) {
      if (playing.value && b === blooms.at(-1)) {
        b.shape = shape.value
        b.color = color.value
      }
      continue
    }
    paint(ctx, b, age, still.value)
    if (!stamped && age >= ascent) {
      stamped = true
      emit('stamp')
    }
  }
  if (!still.value && blooms.length) {
    frame = requestAnimationFrame(tick)
  } else if (playing.value) {
    playing.value = false
    message.value = '这一湖星光，送给今晚的你。'
  }
}
function tick(now: number) {
  if (now - lastDraw < 31) {
    frame = requestAnimationFrame(tick)
    return
  }
  lastDraw = now
  render(now)
}
function launch(event: MouseEvent) {
  if (!active.value || !canvas.value) return
  const now = performance.now()
  if (
    !playing.value &&
    !still.value &&
    blooms.length >= 6 &&
    now - blooms[0].start < 680
  )
    return
  const rect = canvas.value.getBoundingClientRect()
  const scale = Math.max(rect.width / 512, rect.height / 288)
  const dx = rect.width / scale / 2,
    dy = rect.height / scale / 2
  const x = event.detail ? (event.clientX - rect.left) / scale - dx : 0
  const y = event.detail ? (event.clientY - rect.top) / scale - dy : -59
  const radius = Math.max(
    30,
    Math.min(dx - Math.abs(x), dy + y, 44 + Math.random() * 9),
  )
  const b: Bloom = {
    x: 256 + Math.min(dx - radius, Math.max(radius - dx, x)),
    y: 144 + Math.min(-12, Math.max(radius - dy, y)),
    radius,
    start: now,
    shape: shape.value,
    color: color.value,
  }
  if (playing.value) reset()
  blooms = [...blooms.slice(still.value ? -4 : -5), b]
  message.value =
    tints[b.color][0] + ' · ' + flowers[b.shape][0] + '，再点一处试试！'
  if (!frame) render(now)
}
function concert() {
  if (!active.value) return
  if (playing.value) {
    reset()
    return
  }
  reset()
  const now = performance.now()
  // A quiet opening, two duets and a finale using the selected motif.
  const score = [
    [246, 74, 45, 2, 4, 0],
    [151, 95, 45, 0, 1, 1050],
    [348, 85, 47, 0, 0, 1430],
    [201, 70, 43, 1, 3, 2590],
    [286, 83, 39, 1, 2, 3030],
    [136, 86, 40, 2, (color.value + 2) % 5, 4250],
    [371, 94, 43, 0, (color.value + 1) % 5, 4570],
    [251, 78, 56, shape.value, color.value, 5050],
  ]
  blooms = (still.value ? score.slice(-3) : score).map(
    ([x, y, radius, shape, color, delay]) => ({
      x,
      y,
      radius,
      shape,
      color,
      start: now + delay,
    }),
  )
  playing.value = true
  message.value = '湖畔小夜曲 · 选个花形和颜色来压轴。'
  render(now)
}
onMounted(() => {
  ctx = canvas.value!.getContext('2d')
  document.addEventListener('visibilitychange', visibility)
  media.addEventListener('change', motion)
  welcome()
})
watch([active, still], welcome)
onUnmounted(() => {
  reset()
  ctx = null
  document.removeEventListener('visibilitychange', visibility)
  media.removeEventListener('change', motion)
})
</script>
<template>
  <div class="sky">
    <button
      class="lake"
      aria-label="点夜空放烟花，按回车在中央绽放"
      @click="launch"
    >
      <Bay :moving="active && !still" />
      <canvas ref="canvas" width="512" height="288" aria-hidden="true" />
    </button>
    <div class="arrange">
      <div role="group" aria-label="烟花形状" class="motifs">
        <button
          v-for="([name, path], i) in flowers"
          :key="name"
          :aria-pressed="shape === i"
          @click="shape = i"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path :fill="['#b05521', '#cf5179', '#805bc7'][i]" :d="path" />
          </svg>
          {{ name }}
        </button>
      </div>
      <div role="group" aria-label="烟花颜色" class="colors">
        <button
          v-for="([label, ink], i) in tints"
          :key="label"
          :aria-label="label"
          :title="label"
          :aria-pressed="color === i"
          @click="color = i"
        >
          <span :style="{ background: ink }"
            ><Check v-if="color === i" :size="16" :stroke-width="3"
          /></span>
        </button>
      </div>
      <button class="show" :class="{ playing }" @click="concert">
        <component
          :is="playing ? Square : Play"
          :size="14"
          fill="currentColor"
        />{{ playing ? '停止演出' : still ? '一键花束' : '自动一轮' }}
      </button>
      <button
        class="erase"
        title="清空夜空"
        aria-label="清空夜空"
        @click="reset"
      >
        <Eraser :size="17" />
      </button>
    </div>
    <div class="note" role="status">
      {{
        message ||
        (still
          ? '静态模式 · 点夜空，留下你喜欢的烟花。'
          : '选好花形和颜色，点一点夜空。')
      }}
    </div>
  </div>
</template>
<style scoped>
.sky {
  container-type: inline-size;
  color: #25304a;
}
.lake {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 2.08;
  background: #101a3c;
  border: 2px solid #29344a;
  border-radius: 14px;
  overflow: hidden;
  cursor: crosshair;
  touch-action: manipulation;
}
.lake > * {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
canvas {
  object-fit: cover;
  image-rendering: pixelated;
}
.arrange,
.motifs,
.colors,
.colors span {
  display: flex;
  align-items: center;
}
.arrange {
  margin: 13px 0 0;
  gap: 8px;
  justify-content: space-between;
}
.arrange button {
  min-height: 39px;
  font-size: 14px;
  gap: 5px;
  font-weight: 650;
  touch-action: manipulation;
}
.motifs {
  gap: 6px;
  flex: 1;
}
.motifs button,
.show,
.erase {
  padding: 0 10px;
  background: #fffefa;
  border: 2px solid #32334c;
  box-shadow: 0 2px #32334c;
  border-radius: 9px;
  white-space: nowrap;
}
.motifs button {
  flex: 1;
  max-width: 96px;
}
.motifs button[aria-pressed='true'] {
  background: #e2daff;
  box-shadow: none;
  transform: translateY(2px);
}
.colors {
  justify-content: center;
  flex: 1;
}
.colors button {
  width: clamp(34px, 6cqw, 45px);
}
.colors span {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid #30304a;
  justify-content: center;
  box-shadow: inset 0 3px #ffffff57;
}
.colors button[aria-pressed='true'] span {
  outline: 2px solid #30304a;
  outline-offset: 2px;
}
.show {
  background: #ffcf74;
}
.show.playing {
  background: #ffd8d5;
}
.note {
  text-align: center;
  font-size: 13px;
  line-height: 1.55;
  margin-top: 10px;
  color: #565574;
}
.arrange button:active {
  transform: translateY(2px);
  box-shadow: none;
}
@media (hover: hover) {
  .arrange button:hover {
    filter: brightness(0.95);
  }
}
@container (max-width:650px) {
  .lake {
    aspect-ratio: 1.55;
  }
  .arrange {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 10px 6px;
  }
  .motifs {
    grid-column: 1/-1;
  }
  .motifs button {
    max-width: none;
  }
  .colors {
    justify-content: space-evenly;
  }
  .colors button {
    width: auto;
    flex: 1;
  }
}
@container (max-width:405px) {
  .lake {
    aspect-ratio: 1.22;
  }
  .arrange {
    grid-template-columns: 1fr auto;
  }
  .arrange button {
    font-size: 13px;
    padding: 0 4px;
  }
  .colors {
    grid-column: 1/-1;
  }
  .erase {
    width: 42px;
  }
  .note {
    font-size: 12px;
  }
}
</style>
