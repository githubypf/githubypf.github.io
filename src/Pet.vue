<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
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
import {
  found,
  complete,
  ripe,
  visitGarden,
  visitFlowers,
  wearingHat,
} from './adventure'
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
const size = computed(() => (mobile.value ? 66 : 92))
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
const message = ref(''),
  sleep = ref(false),
  playing = ref(false)
let playTime: number
const showInvite = computed(
  () =>
    props.desktop &&
    !mobile.value &&
    !message.value &&
    prefs.petHints &&
    (ripe.value > 0 || visitors.value > 0 || mailReady.value || !sleep.value),
)
function followInvite() {
  if (mailReady.value) return goOut('mail')
  if (visitors.value) return visitFlowers()
  if (ripe.value) return visitGarden()
  openBook(complete.value ? 'tickets' : 'stamps')
}
function play() {
  if (moved) return
  speak(isDog.value ? '球球接住啦！' : '捉到啦！')
  playing.value = true
  clearTimeout(playTime)
  playTime = window.setTimeout(() => (playing.value = false), 820)
}
const lookX = ref(0),
  lookY = ref(0),
  blink = ref(false)
let last = Date.now(),
  timer: number,
  idle: number,
  moved = false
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
  lookX.value = dx
  lookY.value = dy
}
function speak(text: string) {
  sleep.value = false
  last = Date.now()
  message.value = text
  clearTimeout(timer)
  timer = window.setTimeout(() => (message.value = ''), 1900)
}
function pet(e: MouseEvent) {
  if (moved && e.detail) return
  bond()
  const words = isDog.value
    ? ['汪！', '蹭蹭你～', '一起去爬山？', '摇尾巴！']
    : ['喵～', '呼噜噜…', '♥  ♥', '再摸一下嘛']
  speak(words[Math.floor(Math.random() * words.length)])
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
}
function menu(): Entry[] {
  return [
    {
      label: '摸摸' + buddyName.value,
      icon: Heart,
      action: () => {
        bond()
        speak(isDog.value ? '摇尾巴 ♥' : '呼噜噜 ♥')
      },
    },
    {
      label: isDog.value ? '换小猫陪我' : '换小狗陪我',
      icon: isDog.value ? Cat : Dog,
      action: () => {
        chooseBuddy(isDog.value ? 'cat' : 'dog')
        speak('我是' + buddyName.value + '！')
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
      label: isDog.value ? '喂狗粮' : '喂小鱼',
      icon: isDog.value ? Cookie : Fish,
      action: () => {
        bond()
        if (isDog.value) speak('舔得干干净净！')
        else {
          prefs.fish++
          speak('吃掉第 ' + prefs.fish + ' 条鱼！')
        }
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
          speak('我是' + buddyName.value)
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
  let step = 0
  idle = window.setInterval(() => {
    if (!prefs.animation || document.hidden) return
    if (Date.now() - last > 60000) sleep.value = true
    blink.value = ++step % 32 === 0
  }, 150)
})
onUnmounted(() => {
  clearTimeout(playTime)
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
    :style="pos"
    :title="buddyName + ' · 拖动移动，右键或长按互动'"
    :aria-label="'桌面宠物 ' + buddyName"
    v-context="menu"
    @pointerdown="drag"
    @pointermove="move"
    @pointerup="finish"
    @pointercancel="finish"
    @lostpointercapture="finish"
    @click="pet"
    @dblclick="play"
  >
    <span
      class="speech"
      :class="{ raised: wearingHat }"
      v-if="message || (sleep && !showInvite)"
      >{{ message || 'Zzz…' }}</span
    >
    <Buddy
      class="portrait"
      :class="{ playing }"
      :closed="sleep || blink"
      :dx="lookX"
      :dy="lookY"
    />
  </button>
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
    <template v-else-if="complete"><Pixel name="outing" />抽张车票</template>
    <template v-else
      ><Pixel name="treasure" />{{
        found.length ? '继续寻宝' : '一起寻宝'
      }}</template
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
  animation: breathe 3s ease-in-out infinite;
  transform-origin: center bottom;
}
.pet:active .portrait {
  animation: none;
  transform: scale(1.05, 0.96);
}
.speech {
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
.speech.raised {
  bottom: 124%;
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
@keyframes breathe {
  50% {
    transform: scaleY(0.975);
  }
}
.pet .portrait.playing {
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
