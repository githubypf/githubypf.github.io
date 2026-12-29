<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useMotion } from './pets/useMotion'
import type { Action } from './pets/motion'
import Buddy from './outing/Buddy.vue'
import {
  buddyName,
  mailReady,
  isDog,
  goOut,
  bond,
  chooseBuddy,
  rename,
  coats,
  shade,
  changeCoat,
} from './outing/trip'
import { found, ripe, visitGarden, visitFlowers, wearingHat } from './adventure'
import { visitors } from './games/flowers/garden'
import { openBook } from './passport/pages'
import { visitFair } from './fair/ticket'
import { prefs, mobile, openApp } from './system'
import { vContext, type Entry } from './context'
import {
  BookOpen,
  Cat,
  Dog,
  Mountain,
  Cookie,
  Carrot,
  Flower2,
  Shirt,
  ChevronRight,
  Fish,
  Heart,
  Palette,
  Pencil,
  Moon,
  EyeOff,
  RotateCcw,
} from 'lucide-vue-next'
const props = defineProps<{ desktop: boolean }>()
const cat = ref<HTMLButtonElement>()
const width = ref(innerWidth),
  height = ref(innerHeight)
const size = computed(() => (mobile.value ? 68 : 100))
const pad = computed(() => (mobile.value ? 77 : 32))
const draft = ref<{ petX: number; petY: number }>()
const pos = computed(() => {
  const { petX, petY } = draft.value ?? prefs
  const x =
    petX >= 0
      ? petX * width.value
      : mobile.value
        ? width.value - size.value - 16
        : width.value * 0.795
  const y =
    petY >= 0
      ? petY * height.value
      : height.value - size.value - (mobile.value ? 92 : 72)
  return {
    left: Math.max(3, Math.min(width.value - size.value - 5, x)) + 'px',
    top:
      Math.max(
        mobile.value ? 65 : 99,
        Math.min(height.value - size.value - pad.value, y),
      ) + 'px',
    width: size.value + 'px',
  }
})
const {
  action,
  motion,
  animated,
  manualNap,
  start: animate,
} = useMotion(() => props.desktop)
const sleep = computed(() => action.value === 'sleep')
const blink = computed(
  () =>
    props.desktop && action.value === 'idle' && motion.value.frame % 58 === 54,
)
const lookX = ref(0),
  lookY = ref(0)
const message = ref('')
const quick = ref(false)
const anchor = computed(() => {
  const x = parseFloat(pos.value.left) + size.value / 2
  const y =
    parseFloat(pos.value.top) - (wearingHat.value ? size.value * 0.22 : 0)
  return {
    left: Math.max(69, Math.min(width.value - 69, x)) + 'px',
    top: Math.max(88, y - 5) + 'px',
  }
})
const canOffer = computed(
  () =>
    props.desktop && !mobile.value && action.value === 'idle' && !message.value,
)
const showInvite = computed(
  () =>
    canOffer.value &&
    !quick.value &&
    prefs.petHints &&
    (ripe.value > 0 || visitors.value > 0 || mailReady.value),
)
function followInvite() {
  if (mailReady.value) return goOut('mail')
  if (visitors.value) return visitFlowers()
  if (ripe.value) return visitGarden()
}
let moved = false,
  last = Date.now()
let idle: number, timer: number, hoverTimer: number
function showQuick(e?: PointerEvent) {
  if (e?.pointerType === 'touch' || !canOffer.value || start) return
  clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(() => {
    if (canOffer.value && !start) quick.value = true
  }, 220)
}
function focusQuick() {
  if (canOffer.value && cat.value?.matches(':focus-visible')) {
    keepQuick()
    quick.value = true
  }
}
function hideQuick() {
  clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(() => (quick.value = false), 320)
}
function keepQuick() {
  clearTimeout(hoverTimer)
}
watch(canOffer, (visible) => {
  if (!visible) quick.value = false
  else if (matchMedia('(hover: hover)').matches && cat.value?.matches(':hover'))
    showQuick()
})
function clearReaction() {
  last = Date.now()
  clearTimeout(timer)
  clearTimeout(hoverTimer)
  quick.value = false
  message.value = ''
}
watch(sleep, clearReaction, { flush: 'sync' })
function react(next: Action, text = '', delay = 0) {
  clearReaction()
  animate(next)
  if (!text) return
  const show = () => {
    message.value = text
    timer = window.setTimeout(() => (message.value = ''), 1700)
  }
  if (delay && animated.value) timer = window.setTimeout(show, delay)
  else show()
}
watch(isDog, clearReaction, { flush: 'sync' })
function nap(manual = true) {
  animate('sleep', manual)
}
function wake() {
  react('wake', isDog.value ? '哈欠…伸个懒腰！' : '唔，睡得好香～', 820)
}
function pat() {
  if (sleep.value) return wake()
  bond()
  const words = isDog.value
    ? ['汪！', '蹭蹭你～', '耳朵也要挠～', '尾巴停不下来啦']
    : ['喵～', '呼噜噜…', '再往左一点～', '再摸一下嘛']
  react('pet', words[Math.floor(Math.random() * words.length)])
}
function eat() {
  if (action.value === 'eat') return
  bond()
  if (!isDog.value) prefs.fish++
  react(
    'eat',
    isDog.value ? '碗底也舔干净了！' : '第 ' + prefs.fish + ' 条，喵呜～',
    2220,
  )
}
function pet(e: MouseEvent) {
  if ((moved && e.detail) || e.detail > 1) return
  pat()
}
function play() {
  if (!moved) react('play', isDog.value ? '球球接住啦！' : '捉到啦！', 1180)
}
function resize() {
  width.value = innerWidth
  height.value = innerHeight
}
function follow(e: PointerEvent) {
  if (!animated.value || !props.desktop || manualNap.value) return
  const rect = cat.value?.getBoundingClientRect()
  if (!rect) return
  const x = e.clientX - rect.x - rect.width * 0.4,
    y = e.clientY - rect.y - rect.height * 0.3
  if (Math.hypot(x, y) < 120) {
    last = Date.now()
    if (sleep.value) wake()
  }
  lookX.value = Math.round(2 * Math.sign(x))
  lookY.value = Math.round(Math.sign(y))
}
let start:
  { id: number; x: number; y: number; left: number; top: number } | undefined
function drag(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary || start) return
  moved = false
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  start = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    left: el.offsetLeft,
    top: el.offsetTop,
  }
}
function move(e: PointerEvent) {
  if (e.pointerId !== start?.id) return
  const dx = e.clientX - start.x,
    dy = e.clientY - start.y
  if (!moved && Math.hypot(dx, dy) < 6) return
  if (!moved) react('drag')
  moved = true
  draft.value = {
    petX: Math.max(0, Math.min(1, (start.left + dx) / width.value)),
    petY: Math.max(0, Math.min(1, (start.top + dy) / height.value)),
  }
}
function finish(e: PointerEvent) {
  if (e.pointerId !== start?.id) return
  // Only a completed drag updates the shared, persisted preferences.
  if (e.type === 'pointerup' && moved) {
    move(e)
    Object.assign(prefs, draft.value)
  }
  start = undefined
  draft.value = undefined
  if (action.value === 'drag') react('idle')
}
function menu(): Entry[] {
  return [
    {
      label: '摸摸' + buddyName.value,
      icon: Heart,
      action: pat,
    },
    {
      label: isDog.value ? '喂狗粮' : '喂小鱼',
      icon: isDog.value ? Cookie : Fish,
      action: eat,
    },
    {
      label: sleep.value ? '叫醒' : '打个盹',
      icon: Moon,
      action: () => (sleep.value ? wake() : nap()),
    },
    {
      label: isDog.value ? '换小猫陪我' : '换小狗陪我',
      icon: isDog.value ? Cat : Dog,
      action: () => {
        chooseBuddy(isDog.value ? 'cat' : 'dog')
        react('pet', '我是' + buddyName.value + '！')
      },
    },
    { label: '去伙伴小屋', icon: Heart, action: () => goOut('cabin') },
    { label: '萌宠衣柜', icon: Shirt, action: () => openApp('wardrobe') },
    {
      label: '去山湖玩',
      icon: Mountain,
      children: [
        { label: '打开地图', action: () => goOut('map') },
        { label: '逛山湖夜市', action: () => visitFair() },
        { label: '蝴蝶花圃', action: visitFlowers },
        { label: '随心逛逛', action: () => openBook('tickets') },
        {
          label: mailReady.value ? '拆旅行来信' : '旅行邮局',
          action: () => goOut('mail'),
        },
        { label: '湖边钓鱼', action: () => goOut('lake') },
        { label: '观鸟小径', action: () => goOut('birds') },
        { label: '山间远足', action: () => goOut('hike') },
        { label: '落日水漂', action: () => goOut('skip') },
        { label: '沙滩赶海', action: () => goOut('beach') },
        { label: '星野露营', action: () => goOut('camp') },
      ],
    },
    {
      label: '打开寻宝册',
      icon: BookOpen,
      hint: found.value.length + '/3',
      action: () => openBook('stamps'),
    },
    {
      label: '去晴天菜园',
      icon: Carrot,
      hint: ripe.value ? ripe.value + ' 株可收' : '',
      action: visitGarden,
    },
    {
      label: '桌面互动提醒',
      checked: prefs.petHints,
      action: () => (prefs.petHints = !prefs.petHints),
    },
    {
      label: '换毛色',
      line: true,
      icon: Palette,
      children: coats.value.map((label, i) => ({
        label,
        checked: shade.value === i,
        action: () => changeCoat(i),
      })),
    },
    {
      label: '起名字',
      icon: Pencil,
      action: () => {
        const name = prompt('给伙伴取个名字（最多 8 个字）', buddyName.value)
        if (name?.trim()) {
          rename(name)
          react('pet', '我是' + buddyName.value)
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
onMounted(() => {
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', follow)
  idle = window.setInterval(() => {
    if (
      !animated.value ||
      !props.desktop ||
      document.hidden ||
      action.value !== 'idle'
    )
      return
    if (Date.now() - last > 60000) nap(false)
  }, 1000)
})
onUnmounted(() => {
  clearTimeout(hoverTimer)
  clearInterval(idle)
  clearTimeout(timer)
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', follow)
})
</script>
<template>
  <button
    class="pet"
    ref="cat"
    :data-action="action"
    :data-buddy="isDog ? 'dog' : 'cat'"
    :style="pos"
    :aria-label="
      '桌面宠物 ' +
      buddyName +
      (sleep ? '，正在打盹，点击叫醒' : '，点击摸摸，右键或长按互动')
    "
    v-context="menu"
    @pointerenter="showQuick"
    @pointerleave="hideQuick"
    @focus="focusQuick"
    @blur="hideQuick"
    @pointerdown="drag"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="finish"
    @lostpointercapture="finish"
    @click="pet"
    @dblclick="play"
  >
    <Buddy
      class="portrait"
      :class="{ playing: action === 'play' }"
      :motion="motion"
      :closed="blink"
      :dx="action === 'idle' && animated ? lookX : 0"
      :dy="action === 'eat' ? 1 : action === 'idle' && animated ? lookY : 0"
    />
  </button>
  <span v-if="message" role="status" class="speech words" :style="anchor">{{
    message
  }}</span>
  <div
    v-if="canOffer && quick"
    class="pet-care"
    role="group"
    :aria-label="'照顾' + buddyName"
    :style="anchor"
    @pointerenter="keepQuick"
    @pointerleave="hideQuick"
    @focusin="keepQuick"
    @focusout="hideQuick"
  >
    <button title="摸摸" aria-label="摸摸" @click="pat">
      <Heart :size="18" fill="#ff8591" />
    </button>
    <button
      :title="isDog ? '喂狗粮' : '喂小鱼'"
      :aria-label="isDog ? '喂狗粮' : '喂小鱼'"
      @click="eat"
    >
      <Cookie v-if="isDog" :size="19" fill="#ffc16a" /><Fish
        v-else
        :size="20"
        fill="#7bd9ec"
      />
    </button>
    <button title="打个盹" aria-label="打个盹" @click="nap()">
      <Moon :size="18" fill="#ffcb56" />
    </button>
  </div>
  <button
    v-if="showInvite"
    class="speech invite"
    :style="{
      left: 'clamp(72px, calc(' + pos.left + ' + 40px), 100% - 72px)',
      top:
        'max(44px, calc(' + pos.top + ' - ' + (wearingHat ? 64 : 48) + 'px))',
    }"
    @click="followInvite"
  >
    <template v-if="mailReady"><Pixel name="letter" />来信啦</template>
    <template v-else-if="visitors"><Flower2 :size="17" />蝴蝶来啦</template>
    <template v-else-if="ripe"
      ><Carrot :size="17" fill="#ffb461" />{{ ripe }} 株菜熟啦</template
    >
    <ChevronRight :size="14" />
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
.portrait {
  width: 100%;
  filter: drop-shadow(0 2px 1px #23274445);
  transform-origin: center bottom;
}
.pet[data-action='drag']:before {
  opacity: 0.45;
  transform: scale(0.64);
}
.pet-care,
.words {
  transform: translate(-50%, -100%);
}
.pet-care {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px;
  background: #fffef1;
  border: 2px solid #29314e;
  box-shadow: 2px 2px #19233444;
  border-radius: 15px;
  color: #332d44;
}
.pet-care button {
  border-radius: 10px;
  width: 32px;
  height: 31px;
}
.pet-care button:hover,
.pet-care button:focus-visible {
  background: #ffe5bd;
}
.words {
  pointer-events: none;
  max-width: min(95vw, 136px);
}
.speech {
  position: absolute;
  font-size: 13px;
  font-weight: bold;
  background: #fffceb;
  color: #29314e;
  border: 2px solid;
  border-radius: 11px;
  padding: 4px 8px;
  width: max-content;
  text-align: center;
  overflow-wrap: anywhere;
  box-shadow: 2px 2px #19233444;
}
.invite {
  bottom: auto;
  transform: translateX(-50%);
  height: 36px;
  gap: 4px;
}
.invite:after {
  position: absolute;
  content: '';
  width: 9px;
  height: 9px;
  bottom: -7px;
  background: inherit;
  border: solid currentColor;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.invite:hover {
  background: #ffebb0;
}
.invite .pixel {
  width: 20px;
}
.pet .portrait.playing {
  animation: pounce 1.4s ease-in-out;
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
