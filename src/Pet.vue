<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import {
  PATTERNS,
  PATTERN_BUILD,
  BUILDS,
  TABBY,
  buildSprite,
  composeSit,
} from './vendor/pet'
import { prefs, mobile } from './system'
import { vContext, type Entry } from './context'
import {
  Fish,
  Heart,
  Palette,
  Pencil,
  Moon,
  EyeOff,
  RotateCcw,
} from 'lucide-vue-next'
const cat = ref<HTMLButtonElement>(),
  canvas = ref<HTMLCanvasElement>()
const width = ref(innerWidth),
  height = ref(innerHeight)
const size = computed(() => (mobile.value ? 66 : 92))
const pad = computed(() => (mobile.value ? 77 : 32))
const pos = computed(() => ({
  left:
    Math.max(
      3,
      Math.min(
        width.value - size.value - 5,
        prefs.petX < 0
          ? mobile.value
            ? width.value - size.value - 16
            : width.value * 0.795
          : prefs.petX * width.value,
      ),
    ) + 'px',
  top:
    Math.max(
      65,
      Math.min(
        height.value - size.value - pad.value,
        prefs.petY < 0
          ? height.value - size.value - (mobile.value ? 92 : 72)
          : prefs.petY * height.value,
      ),
    ) + 'px',
  width: size.value + 'px',
}))
const message = ref(''),
  sleep = ref(false),
  playing = ref(false)
let playTime: number
function play() {
  if (moved) return
  speak('捉到啦！')
  playing.value = true
  clearTimeout(playTime)
  playTime = window.setTimeout(() => (playing.value = false), 820)
}
let lookX = 0,
  lookY = 0,
  last = Date.now(),
  timer: number,
  idle: number,
  frame = 0,
  moved = false,
  blink = false
const sprite = computed(() => {
  const i = prefs.coat
  return buildSprite(28, 31, () =>
    composeSit({ ...BUILDS[PATTERN_BUILD[i]], tabby: TABBY[i] }),
  )
})
function draw() {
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
    if (sleep.value || blink) {
      ctx.fillRect(cx - 7, cy, 14, 3)
      continue
    }
    ctx.fillRect(cx - 7, cy - 8, 14, 16)
    ctx.fillStyle = p.eye
    ctx.fillRect(cx - 6, cy - 6, 12, 13)
    ctx.fillStyle = '#191626'
    ctx.fillRect(cx - 4 + lookX, cy - 6 + lookY, 8, 12)
    ctx.fillStyle = '#fff'
    ctx.fillRect(cx - 4 + lookX, cy - 5 + lookY, 4, 4)
  }
  ctx.fillStyle = p.outline
  ctx.fillRect(47, 48, 2, 4)
  ctx.fillRect(42, 51, 5, 2)
  ctx.fillRect(49, 51, 5, 2)
}
function resize() {
  width.value = innerWidth
  height.value = innerHeight
}
function follow(e: PointerEvent) {
  if (
    !prefs.animation ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const rect = cat.value?.getBoundingClientRect()
  if (!rect) return
  const x = e.clientX - rect.x - rect.width * 0.4,
    y = e.clientY - rect.y - rect.height * 0.3
  if (Math.hypot(x, y) < 120) {
    last = Date.now()
    sleep.value = false
  }
  const dx = Math.round(2 * Math.sign(x)),
    dy = Math.round(Math.sign(y))
  if (dx === lookX && dy === lookY) return
  lookX = dx
  lookY = dy
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(draw)
}
function speak(text: string) {
  sleep.value = false
  last = Date.now()
  message.value = text
  clearTimeout(timer)
  timer = window.setTimeout(() => (message.value = ''), 1900)
}
function pet() {
  if (moved) {
    moved = false
    return
  }
  speak(
    ['喵～', '呼噜噜…', '♥  ♥', '再摸一下嘛'][Math.floor(Math.random() * 4)],
  )
}
function drag(e: PointerEvent) {
  if (e.button !== 0) return
  moved = false
  const el = e.currentTarget as HTMLElement
  const x = el.offsetLeft,
    y = el.offsetTop
  el.setPointerCapture(e.pointerId)
  const move = (p: PointerEvent) => {
    const dx = p.clientX - e.clientX,
      dy = p.clientY - e.clientY
    if (Math.hypot(dx, dy) < 6) return
    moved = true
    prefs.petX = Math.max(0, Math.min(1, (x + dx) / innerWidth))
    prefs.petY = Math.max(0, Math.min(1, (y + dy) / innerHeight))
  }
  el.addEventListener('pointermove', move)
  el.addEventListener(
    'lostpointercapture',
    () => el.removeEventListener('pointermove', move),
    { once: true },
  )
}
function menu(): Entry[] {
  return [
    {
      label: '摸摸' + prefs.petName,
      icon: Heart,
      action: () => speak('呼噜噜 ♥'),
    },
    {
      label: '喂小鱼',
      icon: Fish,
      action: () => {
        prefs.fish++
        speak('吃掉第 ' + prefs.fish + ' 条鱼！')
      },
    },
    {
      label: sleep.value ? '叫醒' : '打个盹',
      icon: Moon,
      action: () => {
        if (sleep.value) speak('睡醒啦！')
        else {
          message.value = ''
          sleep.value = true
        }
      },
    },
    {
      label: '换毛色',
      line: true,
      icon: Palette,
      children: [
        '橘猫',
        '银虎斑',
        '棕虎斑',
        '暹罗',
        '奶牛猫',
        '黑猫',
        '灰猫',
        '白猫',
        '奶油',
        '玳瑁',
        '三花',
      ].map((label, i) => ({
        label,
        checked: prefs.coat === i,
        action: () => (prefs.coat = i),
      })),
    },
    {
      label: '起名字',
      icon: Pencil,
      action: () => {
        const name = prompt(
          '给小猫取个名字（最多 8 个字）',
          prefs.petName,
        )?.trim()
        if (name) {
          prefs.petName = [...name].slice(0, 8).join('')
          speak('我是' + prefs.petName)
        }
      },
    },
    {
      label: '回到原位',
      line: true,
      icon: RotateCcw,
      action: () => (prefs.petX = prefs.petY = -1),
    },
    { label: '隐藏宠物', icon: EyeOff, action: () => (prefs.pet = false) },
  ]
}
watch([sleep, sprite], draw)
onMounted(() => {
  draw()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', follow)
  let step = 0
  idle = window.setInterval(() => {
    if (!prefs.animation || document.hidden) return
    if (Date.now() - last > 60000) sleep.value = true
    const next = ++step % 32 === 0
    if (blink !== next) {
      blink = next
      draw()
    }
  }, 150)
})
onUnmounted(() => {
  clearTimeout(playTime)
  clearInterval(idle)
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', follow)
})
</script>
<template>
  <button
    class="pet"
    ref="cat"
    :style="pos"
    :title="prefs.petName + ' · 拖动移动，右键或长按互动'"
    :aria-label="'桌面宠物 ' + prefs.petName"
    v-context="menu"
    @pointerdown="drag"
    @click="pet"
  >
    <span v-if="message || sleep">{{ message || 'Zzz…' }}</span>
    <canvas
      @dblclick="play"
      :class="{ playing }"
      ref="canvas"
      width="124"
      height="132"
    ></canvas>
  </button>
</template>
<style scoped>
.pet {
  position: absolute;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-touch-callout: none;
}
.pet:active {
  cursor: grabbing;
}
.pet:before {
  content: '';
  position: absolute;
  bottom: 3%;
  width: 89%;
  height: 13%;
  border-radius: 50%;
  background: #10253555;
}
canvas {
  width: 100%;
  image-rendering: pixelated;
  filter: drop-shadow(0 2px 1px #23274445);
  animation: breathe 3s ease-in-out infinite;
  transform-origin: center bottom;
}
.pet:active canvas {
  animation: none;
  transform: scale(1.05, 0.96);
}
span {
  position: absolute;
  bottom: 105%;
  font-size: 13px;
  font-weight: bold;
  background: #fffceb;
  color: #29314e;
  border: 2px solid;
  border-radius: 11px;
  padding: 4px 8px;
  white-space: nowrap;
  box-shadow: 2px 2px #19233444;
}
@keyframes breathe {
  50% {
    transform: scaleY(0.975);
  }
}
.pet canvas.playing {
  animation: pounce 0.8s ease-in-out;
}
@keyframes pounce {
  20% {
    transform: translateY(-21px) rotate(-8deg);
  }
  40% {
    transform: scale(1.13, 0.85);
  }
  68% {
    transform: translateY(-12px) rotate(6deg);
  }
}
</style>
