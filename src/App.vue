<script setup lang="ts">
import {
  computed,
  nextTick,
  ref,
  watch,
  onMounted,
  onUnmounted,
  defineAsyncComponent,
} from 'vue'
import {
  Search,
  Flower2,
  WifiOff,
  Maximize,
  Minimize,
  ChevronDown,
  X,
  Minus,
  Square,
} from 'lucide-vue-next'
import {
  apps,
  now,
  windows,
  focusApp,
  openApp,
  prefs,
  resize,
  mobile,
  showDesktop,
} from './system'
import ContextMenu from './ContextMenu.vue'
import DesktopArea from './DesktopArea.vue'
import Pet from './Pet.vue'
import Stickies from './Stickies.vue'
import Launcher from './Launcher.vue'
import Dock from './Dock.vue'
import { closeApp, desk } from './desktop'
import { picture } from './wallpaper'
import { landscape, clockOpen, sceneProgress } from './scenery'
import { launchPath } from './navigation'
import { pinnedDate } from './dates/state'
import { visitors } from './games/flowers/garden'
import { popup, toast } from './context'
import { followProgress, ripe, visitFlowers, visitGarden } from './adventure'
import GiftNotice from './GiftNotice.vue'
import { syncTrip, mailReady, goOut } from './outing/trip'
import { focusBadge, timer as focusTimer } from './focus/timer'

const LandscapeClock = defineAsyncComponent(() => import('./scenery/Clock.vue'))
const visible = ref(!document.hidden)
function visibility() {
  visible.value = !document.hidden
  if (visible.value) now.value = new Date()
}
const moving = computed(() => prefs.animation && visible.value)
watch(popup, (p) => {
  if (p) menu.value = ''
})
const snap = ref('')
const switcher = ref(false)
const switchIndex = ref(0)
const switchList = ref<HTMLElement>()
const switchButton = ref<HTMLButtonElement>()
watch(
  [switcher, switchIndex],
  () => {
    const selected =
      switchList.value?.querySelector<HTMLButtonElement>('.highlight')
    selected?.focus({ preventScroll: true })
    selected?.scrollIntoView({ block: 'nearest' })
  },
  { flush: 'post' },
)
function cycle(step: number) {
  if (!opened.value.length) {
    toast('还没有打开的窗口')
    return
  }
  menu.value = ''
  popup.value = undefined
  if (!switcher.value) {
    switchIndex.value = opened.value.findIndex((a) => a.id === active.value)
    if (switchIndex.value < 0 && step < 0) switchIndex.value = 0
  }
  switchIndex.value =
    (switchIndex.value + step + opened.value.length) % opened.value.length
  switcher.value = true
}
function choose(id?: string) {
  if (id) focusApp(id)
  switcher.value = false
  nextTick(() => {
    if (id)
      document
        .querySelector<HTMLElement>('.window.active .titlebar')
        ?.focus({ preventScroll: true })
    else switchButton.value?.focus({ preventScroll: true })
  })
}
function navigateSwitch(e: KeyboardEvent) {
  if (e.key === 'Escape') return choose()
  if (e.key === 'Enter' || e.key === ' ') return // the focused button handles activation
  const buttons = Array.from(switchList.value?.querySelectorAll('button') || [])
  if (!buttons.length) return
  const columns = buttons.filter(
    (b) => b.offsetTop === buttons[0].offsetTop,
  ).length
  const offsets = {
    Tab: e.shiftKey ? -1 : 1,
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -columns,
    ArrowDown: columns,
    Home: -switchIndex.value,
    End: buttons.length - 1 - switchIndex.value,
  }[e.key]
  if (offsets === undefined) return
  e.preventDefault()
  cycle(offsets)
}
function maximize(id: string) {
  focusApp(id)
  windows[id].max = !windows[id].max
}
function release(e: KeyboardEvent) {
  if (switcher.value && e.key === 'Alt')
    choose(opened.value[switchIndex.value]?.id)
}
const documentSupported = document.fullscreenEnabled
const menu = ref('')
const online = ref(navigator.onLine),
  full = ref(false)
const time = computed(() => now.value.toTimeString().slice(0, 5))
const displayTime = computed(() => {
  if (!desk.twelve) return time.value
  return (
    String(now.value.getHours() % 12 || 12).padStart(2, '0') +
    time.value.slice(2)
  )
})
const date = computed(() =>
  now.value
    .toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    })
    .replace('星期', '  星期'),
)
const opened = computed(() => apps.filter((a) => windows[a.id]))
const active = computed(
  () =>
    Object.keys(windows)
      .filter((id) => !windows[id].hidden)
      .sort((a, b) => windows[b].z - windows[a].z)[0],
)
function home() {
  showDesktop()
  menu.value = ''
}
function launch(id: string) {
  menu.value = ''
  openApp(id)
}
function toggle(key: string) {
  menu.value = menu.value === key ? '' : key
}
function keydown(e: KeyboardEvent) {
  if (document.querySelector('dialog[open]')) return
  if (e.altKey && (e.code === 'Backquote' || e.key === 'Tab')) {
    e.preventDefault()
    cycle(e.shiftKey ? -1 : 1)
    return
  }
  if (switcher.value) return navigateSwitch(e)
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggle('search')
  }
  if (e.key === 'Escape') {
    menu.value = ''
    popup.value = undefined
  }
}
function followLink() {
  if (location.hash !== '#/app/scenery') clockOpen.value = false
  if (location.hash.startsWith('#/post/')) openApp('blog')
  else launchPath(location.hash)
}
function sync() {
  online.value = navigator.onLine
  full.value = !!document.fullscreenElement
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('浏览器未允许全屏')
  }
}
let timer: number
const stopProgress = followProgress()
resize()
onMounted(() => {
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('storage', syncTrip)
  followLink()
  window.addEventListener('hashchange', followLink)
  timer = window.setInterval(() => (now.value = new Date()), 1000)
  window.addEventListener('keydown', keydown)
  window.addEventListener('keyup', release)
  window.addEventListener('resize', resize)
  window.addEventListener('online', sync)
  window.addEventListener('offline', sync)
  document.addEventListener('fullscreenchange', sync)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', visibility)
  window.removeEventListener('storage', syncTrip)
  stopProgress()
  window.removeEventListener('hashchange', followLink)
  clearInterval(timer)
  window.removeEventListener('keydown', keydown)
  window.removeEventListener('keyup', release)
  window.removeEventListener('resize', resize)
  window.removeEventListener('online', sync)
  window.removeEventListener('offline', sync)
  document.removeEventListener('fullscreenchange', sync)
})
function drag(e: PointerEvent, id: string, size = false) {
  const win = windows[id]
  if (win.max || mobile.value || e.button !== 0) return
  const { x, y, w, h } = win
  const handle = e.currentTarget as HTMLElement
  handle.setPointerCapture(e.pointerId)
  handle.onpointermove = (p) => {
    const dx = p.clientX - e.clientX,
      dy = p.clientY - e.clientY
    if (size) {
      win.w = Math.min(innerWidth - x, Math.max(350, w + dx))
      win.h = Math.min(innerHeight - y, Math.max(260, h + dy))
    } else {
      snap.value =
        p.clientX < 13 ? 'left' : p.clientX > innerWidth - 13 ? 'right' : ''
      win.x = Math.min(innerWidth - w, Math.max(0, x + dx))
      win.y = Math.min(innerHeight - 48, Math.max(40, y + dy))
    }
  }
  handle.onpointerup = () => {
    if (snap.value) {
      win.x = snap.value === 'left' ? 0 : Math.floor(innerWidth / 2)
      win.y = 40
      win.w = Math.ceil(innerWidth / 2)
      win.h = innerHeight - 148
    }
    prefs.bounds[id] = { x: win.x, y: win.y, w: win.w, h: win.h }
  }
  handle.onlostpointercapture = () => {
    handle.onpointermove = null
    snap.value = ''
  }
}
</script>
<template>
  <main
    :class="['desktop', 'wall' + prefs.wall, { still: !prefs.animation }]"
    @pointerdown="menu = ''"
  >
    <div
      class="wallpaper"
      :style="
        prefs.wall === 3 && picture
          ? { backgroundImage: 'url(' + picture + ')' }
          : {}
      "
    >
      <component
        v-if="landscape"
        :is="landscape.art"
        :progress="prefs.wall === 6 ? sceneProgress : undefined"
        aria-hidden="true"
        :moving="
          moving && !clockOpen && !(active && (mobile || windows[active]?.max))
        "
      />
    </div>
    <LandscapeClock
      v-if="clockOpen"
      :time="displayTime"
      :date="date"
      :suffix="desk.twelve ? (now.getHours() < 12 ? 'AM' : 'PM') : ''"
      :moving="moving"
    />
    <DesktopArea @fullscreen="fullscreen" />
    <ContextMenu />
    <div v-if="snap" class="snap" :class="snap"></div>
    <header class="bar" @pointerdown.stop>
      <button class="brand" @click="home" title="显示桌面">
        <img src="/icon.svg" width="23" alt="" /> YPF OS
      </button>
      <button @click="toggle('apps')" :aria-expanded="menu === 'apps'">
        应用 <ChevronDown :size="14" />
      </button>
      <button
        v-if="mobile && prefs.petHints && (mailReady || visitors || ripe)"
        class="quest"
        @click="
          mailReady ? goOut('mail') : visitors ? visitFlowers() : visitGarden()
        "
        :title="
          mailReady ? '有新的旅行来信' : visitors ? '蝴蝶来啦' : '打开菜园'
        "
        :aria-label="
          mailReady
            ? '有新的旅行来信'
            : visitors
              ? '花圃里有 ' + visitors + ' 只蝴蝶'
              : ripe + ' 株菜可收获'
        "
      >
        <template v-if="mailReady"
          ><Pixel name="letter" /><span>来信</span><i>1</i></template
        >
        <template v-else-if="visitors"
          ><Flower2 :size="18" /><span>蝴蝶</span
          ><i>{{ visitors }}</i></template
        >
        <template v-else
          ><Pixel name="treasure" /><span>菜园</span><i>{{ ripe }}</i></template
        >
      </button>
      <span class="space"></span>
      <button
        v-if="opened.length"
        ref="switchButton"
        title="切换窗口 (Alt + `)"
        :aria-label="'切换窗口，共 ' + opened.length + ' 个'"
        aria-haspopup="dialog"
        @click="cycle(1)"
      >
        <Square :size="15" />{{ opened.length }}
      </button>
      <button
        class="bar-search"
        aria-label="搜索应用、工具和文章"
        title="搜索应用、工具和文章 (Ctrl + K)"
        @click="toggle('search')"
      >
        <Search /><span class="wide">搜索</span><kbd class="wide">Ctrl K</kbd>
      </button>
      <button
        v-if="documentSupported"
        class="wide"
        :title="full ? '退出全屏' : '全屏'"
        @click="fullscreen"
      >
        <Minimize v-if="full" /><Maximize v-else />
      </button>
      <span v-if="!online" class="status" title="离线" aria-label="离线"
        ><WifiOff
      /></span>
      <button
        v-if="focusBadge"
        class="timer-badge"
        :class="{ finished: focusTimer.status === 'finished' }"
        title="回到专注小屋"
        @click="launch('focus')"
      >
        <Pixel name="focus" />{{ focusBadge }}
      </button>
      <time v-if="!focusBadge || !mobile">{{ time }}</time>
    </header>
    <Launcher
      v-if="menu"
      :key="menu"
      :search="menu === 'search'"
      @close="menu = ''"
    />
    <div v-if="prefs.clock" class="clock">
      <button title="切换 12 / 24 小时制" @click="desk.twelve = !desk.twelve">
        <strong>{{ displayTime }}</strong>
      </button>
      <small v-if="desk.twelve">{{ now.getHours() < 12 ? 'AM' : 'PM' }}</small>
      <button
        class="today-link"
        title="打开心情日历"
        @click="launch('journal')"
      >
        {{ date }}
      </button>
      <button
        v-if="pinnedDate"
        class="date-link"
        @click="launch('dates')"
        :title="pinnedDate.title + ' · ' + pinnedDate.label"
      >
        <Pixel name="dates" /><span>{{ pinnedDate.title }}</span
        ><b>{{ pinnedDate.label }}</b>
      </button>
    </div>
    <Stickies />
    <GiftNotice />
    <Pet
      v-if="prefs.pet"
      :desktop="!clockOpen && !active && !menu && !popup && !switcher"
    />
    <div
      v-if="switcher"
      class="switcher"
      role="dialog"
      aria-modal="true"
      aria-label="切换窗口"
      @pointerdown.self="choose()"
    >
      <div ref="switchList">
        <button
          v-for="(app, i) in opened"
          :key="app.id"
          :class="{ highlight: i === switchIndex }"
          :tabindex="i === switchIndex ? 0 : -1"
          @click="choose(app.id)"
        >
          <Pixel :name="app.icon" />{{ app.title }}
        </button>
      </div>
    </div>
    <section
      v-for="a in opened"
      v-show="!windows[a.id].hidden"
      :key="a.id"
      :class="['window', { active: active === a.id, max: windows[a.id].max }]"
      :style="{
        left: windows[a.id].x + 'px',
        top: windows[a.id].y + 'px',
        width: windows[a.id].w + 'px',
        height: windows[a.id].h + 'px',
        zIndex: windows[a.id].z,
      }"
      @pointerdown="focusApp(a.id)"
    >
      <div
        class="titlebar"
        tabindex="-1"
        @pointerdown="drag($event, a.id)"
        @dblclick="maximize(a.id)"
      >
        <Pixel :name="a.icon" />{{ a.title }}<span class="space"></span>
        <div class="controls" @pointerdown.stop @dblclick.stop>
          <button title="最小化" @click="windows[a.id].hidden = true">
            <Minus />
          </button>
          <button class="wide" title="最大化 / 还原" @click="maximize(a.id)">
            <Square />
          </button>
          <button title="关闭" @click="closeApp(a.id)"><X /></button>
        </div>
      </div>
      <div class="content" :inert="mobile && active !== a.id">
        <component
          :is="a.component"
          :active="
            active === a.id && !popup && !switcher && !menu && !clockOpen
          "
        />
      </div>
      <div class="grip wide" @pointerdown="drag($event, a.id, true)"></div>
    </section>
    <Dock @launch="launch" />
  </main>
</template>

<style>
.bar .quest {
  position: relative;
  white-space: nowrap;
}
.bar .timer-badge {
  margin: 0 6px;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  background: #fff3ce;
  color: #844124;
  font-weight: bold;
  white-space: nowrap;
}
.bar .timer-badge.finished {
  background: #d6ffb1;
  color: #26552a;
}
.timer-badge .pixel {
  width: 22px;
}
@media (max-width: 425px) {
  .bar .timer-badge {
    font-size: 12px;
    margin-inline: 2px;
    padding-inline: 4px;
  }
}
@media (max-width: 425px) {
  .timer-badge .pixel {
    display: none;
  }
}
@media (max-width: 385px) {
  .bar:has(.timer-badge) .brand {
    font-size: 0;
    gap: 0;
  }
}
.bar .quest .pixel {
  width: 21px;
}
.quest i {
  position: absolute;
  top: 0;
  right: -3px;
  background: #ca4128;
  color: white;
  font: bold 11px/15px sans-serif;
  border-radius: 12px;
  min-width: 15px;
}
@media (max-width: 425px) {
  .bar:has(.quest) .status {
    display: none;
  }
  .bar {
    white-space: nowrap;
  }
}
@media (max-width: 370px) {
  .desktop .bar {
    padding: 0 5px;
  }
  .desktop .bar button {
    padding: 0 4px;
  }
  .bar .quest span {
    display: none;
  }
  .desktop .bar .brand {
    gap: 5px;
    font-size: 14px;
  }
}
@media (max-width: 315px) {
  .desktop .bar .brand {
    font-size: 0;
    gap: 0;
  }
}
.clock button {
  color: white;
  pointer-events: auto;
}
.clock .date-link {
  display: flex;
  margin: 11px auto 0;
  padding: 5px 12px 5px 9px;
  max-width: min(250px, 85vw);
  border: 1px solid #fff9;
  border-radius: 20px;
  background: #fff9eede;
  box-shadow: 0 2px 6px #143c7730;
  color: #23395a;
  font-size: 13px;
  font-weight: 600;
}
.date-link:hover {
  background: #fff;
}
.date-link .pixel {
  width: 20px;
}
.date-link span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.date-link b {
  color: #9e3b4e;
}
.bar-search kbd {
  padding: 1px 5px;
  border: 1px solid #27446736;
  border-radius: 4px;
  font: 12px system-ui;
}
@media (min-width: 700px) and (min-height: 500px) {
  .bar .bar-search {
    height: 28px;
    gap: 7px;
    background: #ffffff54;
    border: 1px solid #22467117;
    border-radius: 9px;
  }
  .bar .bar-search:hover {
    background: #fff9;
  }
}
.clock small {
  position: absolute;
  color: white;
  font: 14px var(--pixel);
  right: -36px;
  top: 12px;
  text-shadow: 1px 2px #28539688;
}
.snap {
  position: absolute;
  top: 44px;
  bottom: 108px;
  width: calc(50% - 8px);
  border: 2px solid #fff;
  background: #b8d7ff70;
  border-radius: 12px;
  pointer-events: none;
  z-index: 99998;
}
.snap.left {
  left: 4px;
}
.snap.right {
  right: 4px;
}
.switcher {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  z-index: 110000;
  background: #16253c47;
}
.switcher > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 92vw;
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-padding: 10px;
  gap: 8px;
  background: #edf6ffed;
  backdrop-filter: blur(16px);
  border: 1.5px solid #253753;
  padding: 12px;
  border-radius: 16px;
}
.switcher button {
  flex-direction: column;
  border-radius: 10px;
  padding: 12px;
  width: 88px;
  font-size: 13px;
  font-weight: bold;
}
.switcher button:hover,
.switcher .highlight {
  background: #b6dbff;
}
.switcher .pixel {
  width: 44px;
}
@media (max-width: 410px) {
  .switcher > div {
    padding: 8px;
    gap: 4px;
  }
  .switcher button {
    width: 76px;
    padding: 8px 2px;
  }
}
.menu {
  max-height: calc(100dvh - 60px);
  overflow: auto;
}
[aria-label='程序坞'] button,
.post,
.shortcuts button,
.surface {
  -webkit-touch-callout: none;
  user-select: none;
  -webkit-user-select: none;
}
</style>
