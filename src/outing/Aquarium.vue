<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { prefs } from '../system'
import TankReef from './TankReef.vue'
import FishArt from './FishArt.vue'

const props = defineProps<{
  active: boolean
  theme: number
  visitors: number[]
}>()
const emit = defineEmits<{ fed: [index: number] }>()
const tank = ref<SVGSVGElement>()
const spriteLayer = ref<SVGGElement>()
const foodLayer = ref<SVGGElement>()
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(motion.matches)
const visible = ref(!document.hidden)
const still = computed(() => reduced.value || !prefs.animation)
const active = computed(() => props.active && visible.value)
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(v, max))
let seq = 0,
  clock = 0,
  frame = 0,
  last = 0,
  heartTimer = 0

function newFish(index: number, n: number) {
  const dir = n % 2 ? 1 : -1
  const size = [0.8, 1.12, 0.7, 0.95, 1.04, 1.13][index]
  return {
    id: ++seq,
    index,
    size,
    x: 42 + ((n * 107 + 79) % 235),
    y: 24 + ((n * 32 + 29) % 83),
    vx: dir * 16,
    vy: 0,
    facing: dir,
    dir,
    lane: 30 + ((n * 31 + 29) % 75),
    speed: 14 + Math.random() * 9,
    turn: 3 + Math.random() * 7,
    phase: Math.random() * Math.PI * 2,
  }
}
type Swimmer = ReturnType<typeof newFish>
type Dot = { id: number; x: number; y: number }
const shoal = shallowRef<Swimmer[]>([])
const pellets = shallowRef<Dot[]>([])
const hearts = ref<Dot[]>([])
watch(
  () => props.visitors.slice(),
  (ids) => {
    // Retain each fish's own trajectory when the owner adds a new one.
    const pool = shoal.value.slice()
    shoal.value = ids.map((id, i) => {
      const at = pool.findIndex((f) => f.index === id)
      return at === -1 ? newFish(id, i) : pool.splice(at, 1)[0]
    })
    if (!ids.length) {
      pellets.value = []
      hearts.value = []
      clearTimeout(heartTimer)
    }
  },
  { immediate: true },
)

function bite(f: Swimmer) {
  hearts.value = [
    ...hearts.value.slice(-7),
    { id: ++seq, x: f.x + f.facing * 6, y: Math.max(f.y - 8, 15) },
  ]
  clearTimeout(heartTimer)
  heartTimer = window.setTimeout(() => (hearts.value = []), 1200)
  emit('fed', f.index)
}

function feed(x = 160) {
  if (!active.value || !shoal.value.length || pellets.value.length >= 6)
    return false
  x = clamp(x, 22, 298)
  if (still.value) {
    const nearest = shoal.value.reduce((a, b) =>
      Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b,
    )
    bite(nearest)
  } else {
    pellets.value = [...pellets.value, { id: ++seq, x, y: 5 }]
  }
  return true
}
defineExpose({ feed })
function drop(event: MouseEvent) {
  const m = tank.value?.getScreenCTM()
  if (m)
    feed(
      new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse()).x,
    )
}

function swim(f: Swimmer, dt: number) {
  let dx = f.dir * f.speed
  let dy =
    clamp((f.lane - f.y) * 0.65, -13, 13) + 3 * Math.sin(clock * 1.7 + f.phase)
  f.turn -= dt
  if (f.turn <= 0 || (f.dir === 1 && f.x > 290) || (f.dir === -1 && f.x < 30)) {
    f.dir *= -1
    f.turn = 5 + Math.random() * 9
    f.lane = 23 + Math.random() * 83
  }
  let target: Dot | undefined,
    distance = Infinity
  for (const p of pellets.value) {
    const d = Math.hypot(p.x - f.x, p.y - f.y)
    if (d < distance) {
      distance = d
      target = p
    }
  }
  if (target) {
    // Chase the closest crumb, braking on approach. Fish in the distance
    // are attracted too, but the nearest fish is usually the first to eat.
    const deltaX = target.x - f.x,
      deltaY = target.y - f.y
    const nose = f.size * 12 * f.facing
    if (distance < 8 || Math.hypot(deltaX - nose, deltaY) < 5) {
      pellets.value = pellets.value.filter((p) => p !== target)
      f.dir = f.facing < 0 ? -1 : 1
      f.turn = 2 + Math.random() * 5
      f.lane = 36 + Math.random() * 64
      bite(f)
    } else {
      const k = Math.min(3, (distance > 100 ? 42 : 68) / distance)
      dx = deltaX * k
      dy = deltaY * k
    }
  }
  // Separate nearby bodies more strongly across lanes than along them.
  for (const other of shoal.value) {
    if (f === other) continue
    const x = f.x - other.x,
      y = f.y - other.y
    const gap = Math.hypot(x * 0.55, y)
    if (gap > 0 && gap < 16) {
      const repel = (Math.min(1, distance / 45) * (16 - gap)) / gap
      dx += x * 0.45 * repel
      dy += y * 1.6 * repel
    }
  }
  const accel = 1 - Math.exp(-dt * (target ? 6 : 3))
  f.vx += (dx - f.vx) * accel
  f.vy += (dy - f.vy) * accel
  f.x = clamp(f.x + f.vx * dt, 16, 304)
  f.y = clamp(f.y + f.vy * dt, 14, 113)
  if (Math.abs(f.vx) > 3)
    f.facing += clamp(Math.sign(f.vx) - f.facing, -dt * 7, dt * 7)
}

function pose(f: Swimmer) {
  const tilt = clamp(f.vy * f.facing * 0.85, -32, 32)
  const squash = (f.facing >= 0 ? 1 : -1) * Math.max(0.16, Math.abs(f.facing))
  return `translate(${f.x} ${f.y}) rotate(${tilt}) scale(${-squash * f.size} ${f.size})`
}
function tick(t: number) {
  const dt = clamp((t - last) / 1000, 0, 0.05)
  clock += dt
  last = t
  pellets.value.forEach((p, i) => {
    p.y = Math.min(108, p.y + dt * 18)
    p.x += dt * 3 * Math.sin(p.id + clock * 3)
    foodLayer.value?.children[i]?.setAttribute(
      'transform',
      `translate(${p.x} ${p.y})`,
    )
  })
  shoal.value.forEach((f, i) => {
    swim(f, dt)
    spriteLayer.value?.children[i]?.setAttribute('transform', pose(f))
  })
  frame = requestAnimationFrame(tick)
}
function updateMotion() {
  reduced.value = motion.matches
}
function checkPage() {
  visible.value = !document.hidden
}
watch(
  [active, still, () => shoal.value.length],
  () => {
    cancelAnimationFrame(frame)
    if (!active.value || !shoal.value.length) return
    if (still.value) {
      const dropped = pellets.value
      pellets.value = []
      dropped.forEach((p) => feed(p.x))
      return
    }
    last = performance.now()
    frame = requestAnimationFrame(tick)
  },
  { immediate: true },
)
onMounted(() => {
  motion.addEventListener('change', updateMotion)
  document.addEventListener('visibilitychange', checkPage)
})
onUnmounted(() => {
  motion.removeEventListener('change', updateMotion)
  document.removeEventListener('visibilitychange', checkPage)
  clearTimeout(heartTimer)
  cancelAnimationFrame(frame)
})
</script>
<template>
  <svg
    ref="tank"
    class="aquarium"
    :class="{ asleep: !active, still, swarm: pellets.length }"
    viewBox="0 0 320 148"
    shape-rendering="crispEdges"
    :role="visitors.length ? 'button' : 'img'"
    :aria-label="visitors.length ? '点击水面投喂' : '空水族箱'"
    :tabindex="visitors.length && active ? 0 : undefined"
    @click="drop"
    @keydown.enter.prevent="!$event.repeat && feed()"
    @keydown.space.prevent="!$event.repeat && feed()"
  >
    <TankReef :theme="theme" />
    <g ref="spriteLayer" class="school">
      <g
        v-for="f in shoal"
        :key="f.id"
        :transform="pose(f)"
        :style="{ '--beat': -f.phase + 's' }"
      >
        <FishArt :index="f.index" x="-16" y="-10" width="32" height="20" />
      </g>
    </g>
    <g ref="foodLayer">
      <g
        v-for="p in pellets"
        :key="p.id"
        :transform="`translate(${p.x} ${p.y})`"
      >
        <path fill="#ffffa6" d="M-1-3h3v1h1v4H2v1h-4V2h-1v-4h2Z" />
        <path fill="#bb5626" d="M-1-2h3v4h-4v-3h1Z" />
        <path fill="#ffb237" d="M-1-2h2v2h-2Z" />
      </g>
    </g>
    <g v-for="p in hearts" :key="p.id" :transform="`translate(${p.x} ${p.y})`">
      <path
        class="love"
        stroke="#fff1cd"
        stroke-width=".8"
        fill="#ff5c76"
        d="M-5-3h1v-1h3v1h2v-1h3v1h1v4H3v2H1v2h-2V3h-2V1h-2Z"
      />
    </g>
  </svg>
</template>
<style scoped>
.aquarium {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 320/148;
  overflow: hidden;
  user-select: none;
  touch-action: manipulation;
}
.aquarium[role='button'] {
  cursor: pointer;
}
.asleep :deep(*) {
  animation-play-state: paused !important;
}
.still :deep(*) {
  animation: none !important;
}
.school :deep(svg > g:first-child > path:first-child) {
  transform-origin: 22px 10px;
  animation: tail 0.62s ease-in-out infinite alternate;
  animation-delay: var(--beat);
}
.swarm .school :deep(svg > g:first-child > path:first-child) {
  animation-duration: 0.25s;
}
.love {
  animation: heart 0.94s ease-out forwards;
}
@keyframes tail {
  from {
    transform: scaleX(0.58) rotate(-8deg);
  }
  to {
    transform: rotate(7deg);
  }
}
@keyframes heart {
  0% {
    transform: scale(0.3);
  }
  35% {
    transform: translateY(-3px) scale(1.13);
  }
  to {
    transform: translateY(-13px);
    opacity: 0;
  }
}
</style>
