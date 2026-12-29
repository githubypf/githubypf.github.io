<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { BookOpen, RotateCcw, Trophy } from 'lucide-vue-next'
import { prefs } from '../../system'
import Basin from './Basin.vue'
import Koi from './Koi.vue'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ stamp: [] }>()
const names = ['小朱砂', '蜜柑', '红白锦', '琉璃蓝', '樱花尾', '星河墨']
const key = 'ypf-fair-scoop-v1'
const turns = 8
const book = ref(names.map(() => 0))
const record = ref(0)
const volatile = ref(false)
const count = computed(() => book.value.filter(Boolean).length)
const positive = (n: unknown) =>
  typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? n : 0
try {
  const d = JSON.parse(localStorage.getItem(key) || '{}')
  book.value = names.map((_, i) => positive(d?.book?.[i]))
  record.value = positive(d?.record)
} catch {
  volatile.value = true
}
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ book: book.value, record: record.value }),
    )
    volatile.value = false
  } catch {
    volatile.value = true
  }
}

const surface = ref<SVGSVGElement>()
const layer = ref<SVGGElement>()
const remaining = ref(turns),
  score = ref(0)
const net = ref({ x: 144, y: 87 })
const media = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(media.matches),
  visible = ref(!document.hidden)
const still = computed(() => !prefs.animation || reduced.value)
const active = computed(() => props.active && visible.value)
const positions = [
  [51, 46],
  [96, 110],
  [166, 50],
  [218, 112],
  [226, 43],
  [63, 136],
  [143, 85],
  [158, 141],
  [205, 80],
  [115, 49],
]
const restingSpots = [...positions, [46, 85], [186, 128], [249, 86], [98, 79]]
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v))
function school() {
  const offset = Math.floor(Math.random() * names.length)
  return positions.map(([x, y], i) => ({
    x,
    y,
    kind: (offset + i) % names.length,
    angle: Math.random() * Math.PI * 2,
    speed: 11 + Math.random() * 13,
    phase: Math.random() * Math.PI * 2,
    dart: 0,
  }))
}
type Fish = ReturnType<typeof school>[number]
const fish = shallowRef(school())
const lifted = shallowRef<Fish[]>([])
const pending = ref(false)
const notice = ref('')
const previousBest = ref(record.value)
const over = computed(() => !remaining.value && !pending.value)
const message = computed(() => {
  if (over.value)
    return score.value > previousBest.value
      ? '刷新纪录啦！下一轮能捞到几条？'
      : '瞄准鱼群，一网能捞好几条。'
  return notice.value || '点小鱼，或拖动纸网松手捞。每条 1 分，捞完放回。'
})
let stamped = false
let pointer: number | undefined
let frame = 0,
  previous = 0,
  clock = 0,
  timeout = 0
function pose(f: Fish) {
  return `translate(${f.x} ${f.y}) rotate(${(f.angle * 180) / Math.PI})`
}
function swim(f: Fish, dt: number) {
  // Turn gently in open water, then bank away from the pool edges.
  let dx = clamp(f.x, 45, 243) - f.x,
    dy = clamp(f.y, 40, 136) - f.y
  for (const other of fish.value) {
    if (other === f) continue
    const x = f.x - other.x,
      y = f.y - other.y
    if (x * x + y * y < 16 * 16) {
      dx += x
      dy += y
    }
  }
  if (dx || dy) {
    const target = Math.atan2(-dy, -dx) - f.angle
    f.angle += clamp(
      Math.atan2(Math.sin(target), Math.cos(target)),
      -3.3 * dt,
      3.3 * dt,
    )
  } else {
    f.angle +=
      dt *
      (Math.sin(clock * 1.1 + f.phase) * 0.88 +
        Math.cos(clock * 0.64 + f.phase) * 0.56)
  }
  f.dart = Math.max(0, f.dart - dt * 130)
  const d = (f.speed + f.dart) * dt
  f.x = clamp(f.x - d * Math.cos(f.angle), 18, 270)
  f.y = clamp(f.y - d * Math.sin(f.angle), 18, 158)
}
function tick(t: number) {
  frame = requestAnimationFrame(tick)
  if (t - previous < 32) return
  const dt = Math.min(0.07, (t - previous) / 1000)
  previous = t
  clock += dt
  fish.value.forEach((f, i) => {
    if (!lifted.value.includes(f)) swim(f, dt)
    layer.value?.children[i]?.setAttribute('transform', pose(f))
  })
}
function release() {
  clearTimeout(timeout)
  for (const [i, f] of lifted.value.entries()) {
    if (still.value) {
      const spots = restingSpots.filter(([x, y]) =>
        fish.value.every((o) => Math.hypot(x - o.x, y - o.y) > 20),
      )
      const [x, y] = spots[Math.floor(Math.random() * spots.length)] || [
        288 - f.x,
        176 - f.y,
      ]
      f.x = x
      f.y = y
    } else {
      f.angle += i % 2 ? -1 : 1
      f.dart = 75
    }
  }
  lifted.value = []
  pending.value = false
}
function cast() {
  if (!active.value || !remaining.value || pending.value) return
  const { x, y } = net.value
  const caught = fish.value.filter((f) => Math.hypot(f.x - x, f.y - y) <= 24)
  remaining.value--
  pending.value = true
  lifted.value = caught
  if (caught.length) {
    const newKinds = new Set<string>()
    for (const f of caught) {
      if (!book.value[f.kind]) newKinds.add(names[f.kind])
      book.value[f.kind]++
    }
    const detail = newKinds.size
      ? '图鉴新增 ' + [...newKinds].join('、')
      : names[caught[0].kind] + '又回到水里啦。'
    notice.value = `一网 ${caught.length} 条！${detail}`
    score.value += caught.length
    record.value = Math.max(score.value, record.value)
    save()
    if (!stamped) {
      stamped = true
      emit('stamp')
    }
  } else {
    notice.value = '小鱼从网边溜走啦，试试瞄准鱼身。'
  }
  timeout = window.setTimeout(
    release,
    still.value ? 240 : caught.length ? 720 : 360,
  )
}
function reset() {
  if (!active.value) return
  previousBest.value = record.value
  fish.value = school()
  score.value = 0
  remaining.value = turns
  notice.value = ''
  net.value = { x: 144, y: 87 }
  surface.value?.focus({ preventScroll: true })
}
function aim(e: PointerEvent) {
  if (!active.value || over.value || pending.value) return
  const m = surface.value?.getScreenCTM()
  if (!m) return
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
  net.value = { x: clamp(p.x, 0, 288), y: clamp(p.y, 0, 176) }
}
function hold(e: PointerEvent) {
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    pending.value ||
    over.value ||
    !active.value
  )
    return
  pointer = e.pointerId
  surface.value?.setPointerCapture(pointer)
  aim(e)
}
function drop(e: PointerEvent) {
  if (e.pointerId !== pointer) return
  pointer = undefined
  aim(e)
  cast()
}
function cancel(e: PointerEvent) {
  if (e.pointerId === pointer) pointer = undefined
}
function steer(e: KeyboardEvent) {
  if (!active.value || pending.value || over.value) return
  const arrows: Record<string, number[]> = {
    ArrowLeft: [-7, 0],
    ArrowRight: [7, 0],
    ArrowUp: [0, -7],
    ArrowDown: [0, 7],
  }
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    if (!e.repeat) cast()
  } else if (arrows[e.key]) {
    e.preventDefault()
    const [dx, dy] = arrows[e.key]
    net.value = {
      x: clamp(net.value.x + dx, 4, 284),
      y: clamp(net.value.y + dy, 4, 172),
    }
  }
}
function checkPage() {
  visible.value = !document.hidden
}
function checkMotion() {
  reduced.value = media.matches
}
watch(
  [active, still, over],
  () => {
    cancelAnimationFrame(frame)
    if (!active.value) {
      pointer = undefined
      release()
    } else if (!still.value && !over.value) {
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
  },
  { immediate: true },
)
onMounted(() => {
  document.addEventListener('visibilitychange', checkPage)
  media.addEventListener('change', checkMotion)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  clearTimeout(timeout)
  document.removeEventListener('visibilitychange', checkPage)
  media.removeEventListener('change', checkMotion)
})
</script>
<template>
  <div class="scoop" :class="{ calm: still || !active || over }">
    <div class="layout">
      <section>
        <header>
          <b>余 {{ remaining }} 网</b>
          <span class="dots" aria-hidden="true"
            ><i v-for="i in turns" :key="i" :class="{ used: i > remaining }"
          /></span>
          <b>{{ score }} 分</b>
          <span><Trophy :size="15" fill="#ffca55" /> 最佳 {{ record }}</span>
        </header>
        <div class="wood">
          <div class="tub">
            <svg
              ref="surface"
              class="surface"
              viewBox="0 0 288 176"
              shape-rendering="crispEdges"
              role="button"
              aria-label="捞金鱼，点击小鱼或拖网松手，也可以方向键移动，回车确认"
              :tabindex="over ? -1 : 0"
              @pointerdown="hold"
              @pointermove="
                ($event.pointerId === pointer ||
                  ($event.pointerType === 'mouse' && pointer === undefined)) &&
                aim($event)
              "
              @pointercancel="cancel"
              @lostpointercapture="cancel"
              @pointerup="drop"
              @keydown="steer"
            >
              <Basin />
              <g :transform="`translate(${net.x} ${net.y})`">
                <circle
                  r="24"
                  fill="#fffbed"
                  fill-opacity=".29"
                  shape-rendering="geometricPrecision"
                />
                <circle
                  v-if="pending"
                  class="wave"
                  r="24"
                  fill="none"
                  stroke="#fff"
                  stroke-width="1"
                  opacity=".8"
                  shape-rendering="geometricPrecision"
                />
              </g>
              <g ref="layer">
                <g
                  v-for="(f, i) in fish"
                  :key="i"
                  :transform="pose(f)"
                  :style="{ '--offset': -f.phase + 's' }"
                >
                  <ellipse
                    rx="15"
                    ry="7"
                    fill="#104663"
                    opacity=".35"
                    shape-rendering="geometricPrecision"
                  />
                  <g :class="{ raised: lifted.includes(f) }">
                    <Koi
                      :kind="f.kind"
                      x="-14"
                      y="-10"
                      width="28"
                      height="18"
                    />
                  </g>
                </g>
              </g>
              <g :transform="`translate(${net.x} ${net.y})`" class="net">
                <g :class="{ dip: pending }">
                  <g
                    shape-rendering="geometricPrecision"
                    stroke-linecap="round"
                    fill="none"
                  >
                    <path d="M17 17l23 23" stroke="#803e4b" stroke-width="8" />
                    <path d="M17 17l23 23" stroke="#ffd679" stroke-width="5" />
                    <circle r="24" stroke="#8c3d4d" stroke-width="4" />
                    <circle r="24" stroke="#ff9b94" stroke-width="2.5" />
                    <path
                      d="M-23-4A23 23 0 0 1-4-23"
                      stroke="#fff9c6"
                      stroke-width="1.8"
                    />
                  </g>
                  <path
                    fill="#ef606d"
                    stroke="#8c3d4d"
                    d="M17 20v-6h5v4h4v5h-5v4h-5v-6Z"
                  />
                  <path fill="#fff7a4" d="M18 18h4v4h-4Z" />
                </g>
                <g
                  v-if="lifted.length"
                  class="reward"
                  fill="#ffec89"
                  stroke="#66364a"
                  stroke-width="2"
                  paint-order="stroke"
                >
                  <text
                    y="-7"
                    text-anchor="middle"
                    font-size="15"
                    font-weight="bold"
                  >
                    +{{ lifted.length }}
                  </text>
                  <path d="M-19-10l3-4 3 4-3 4ZM13-12l3-4 3 4-3 4Z" />
                </g>
              </g>
            </svg>
            <div class="result" v-if="over">
              <strong>{{
                score
                  ? '捞到 ' + score + ' 条，已放回池里'
                  : '小鱼都从网边溜走啦'
              }}</strong>
              <button @click="reset"><RotateCcw :size="16" />再来一局</button>
            </div>
          </div>
        </div>
        <p role="status">{{ message }}</p>
      </section>
      <aside>
        <h3>
          <BookOpen :size="17" />小鱼图鉴
          <span>{{ count }} / {{ names.length }}</span>
        </h3>
        <div class="collection">
          <div
            v-for="(name, i) in names"
            :key="name"
            :class="{ missing: !book[i] }"
          >
            <Koi :kind="i" />
            <b>{{ name }}</b><small>{{
              book[i] ? book[i] + ' 条' : '未遇见'
            }}</small>
          </div>
        </div>
        <small>{{
          volatile
            ? '浏览器无法保存，仅本页有效。'
            : count === names.length
              ? '六种小鱼都见过啦！'
              : '试试瞄准两条鱼中间。'
        }}</small>
      </aside>
    </div>
  </div>
</template>
<style scoped>
.scoop {
  container-type: inline-size;
  user-select: none;
  color: #483039;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 186px;
  gap: 12px;
  max-width: 835px;
  margin: auto;
}
section,
aside {
  border-radius: 14px;
  border: 2px solid #412b42;
  background: #fff5da;
  box-shadow: 0 3px #412b42;
  overflow: hidden;
}
header,
header span,
.dots,
h3 {
  display: flex;
  align-items: center;
  gap: 5px;
}
header {
  padding: 10px 12px;
  gap: 12px;
}
header b {
  font-size: 16px;
}
.dots {
  margin-right: auto;
  gap: 3px;
}
.dots i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1.5px solid #a34a44;
  background: #ff8177;
  box-shadow: inset 1px 2px #ffc596;
}
.dots .used {
  background: #e8d1b3;
  border-color: #c49c88;
  box-shadow: none;
}
.wood {
  background:
    repeating-linear-gradient(90deg, transparent 0 63px, #8d4636 63px 65px),
    linear-gradient(#eda462, #b5583c);
  border-block: 2px solid #763e39;
  padding: 8px;
  box-shadow: inset 0 3px #ffcf8c;
}
.tub {
  position: relative;
  overflow: hidden;
  border: 2px solid #683d3c;
  box-shadow: 0 2px #ffc476;
  border-radius: 12px;
}
.surface {
  display: block;
  width: 100%;
  aspect-ratio: 288/176;
  touch-action: none;
  cursor: none;
}
.surface:focus-visible {
  outline: 2px dashed #fff8ac;
  outline-offset: -6px;
}
.surface * {
  pointer-events: none;
}
.result {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 12px;
  background: #1f293f91;
  color: white;
  text-shadow: 0 2px #294359;
  font-size: 17px;
}
.result button {
  background: #ffe27d;
  color: #502934;
  padding: 10px 18px;
  font-size: 15px;
  font-weight: bold;
  border: 2px solid #4d3042;
  border-radius: 11px;
  box-shadow: 0 3px #4d3042;
}
.result button:hover {
  background: #fff69f;
}
p {
  margin: 0;
  text-align: center;
  padding: 9px 5px;
  line-height: 1.45;
  font-weight: 600;
  font-size: 13px;
}
aside {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
h3 {
  margin: 0;
  font-size: 15px;
}
h3 span {
  margin-left: auto;
  font-size: 13px;
}
.collection {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
}
.collection > div {
  background: #fffdf0;
  border: 1.5px solid #e8ba84;
  border-radius: 10px;
  display: grid;
  align-content: center;
  text-align: center;
  padding: 5px 1px;
  font-size: 13px;
}
.collection svg {
  width: 52px;
  max-width: 100%;
  margin: auto;
}
.collection :deep(*) {
  animation: none;
}
.missing svg {
  filter: grayscale(1);
  opacity: 0.46;
}
small {
  font-size: 12px;
  color: #764f42;
  text-align: center;
}
.raised {
  animation: raise 0.72s ease-in-out;
}
.dip {
  animation: dip 0.36s ease-out;
}
.reward {
  animation: up 0.72s ease-out forwards;
}
.wave {
  animation: wave 0.5s ease-out forwards;
}
.calm :deep(*) {
  animation: none !important;
}
@keyframes raise {
  50% {
    transform: scale(1.24);
  }
}
@keyframes dip {
  40% {
    transform: scale(0.88);
  }
}
@keyframes up {
  to {
    transform: translateY(-13px);
    opacity: 0.2;
  }
}
@keyframes wave {
  to {
    transform: scale(1.6);
    opacity: 0;
  }
}
@container (max-width:600px) {
  .layout {
    grid-template-columns: 1fr;
  }
  aside {
    padding: 9px;
  }
  .collection {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .collection svg {
    width: 42px;
  }
  .collection > div {
    font-size: 12px;
    padding: 3px 1px;
  }
  .wood {
    padding: 5px;
  }
  header {
    gap: 7px;
    padding: 9px;
    font-size: 13px;
  }
  header b {
    font-size: 14px;
  }
  .dots {
    gap: 2px;
  }
  .dots i {
    width: 9px;
    height: 9px;
  }
  p {
    font-size: 12px;
  }
}
</style>
