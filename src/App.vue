<script setup lang="ts">
import {
  computed,
  ref,
  watch,
  onMounted,
  onUnmounted,
  defineAsyncComponent,
} from 'vue'
import {
  Search,
  Wifi,
  WifiOff,
  BatteryFull,
  Maximize,
  Minimize,
  ChevronDown,
  X,
  Minus,
  Square,
} from 'lucide-vue-next'
import {
  apps,
  newsTab,
  now,
  windows,
  focusApp,
  openApp,
  activityLinks,
  openActivity,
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
import { appMenu, closeApp, dock, desk } from './desktop'
import { picture } from './wallpaper'
import { landscape, clockOpen, openScenery } from './scenery'
import { stalls, visitFair } from './fair/ticket'
import { popup, vContext, toast } from './context'
import { followProgress, ripe, visitFlowers, visitGarden } from './adventure'
import GiftNotice from './GiftNotice.vue'
import { syncTrip, mailReady, goOut, places } from './outing/trip'
import { focusBadge, timer as focusTimer } from './focus/timer'

const LandscapeClock = defineAsyncComponent(() => import('./scenery/Clock.vue'))
const visible = ref(!document.hidden)
function visibility() {
  visible.value = !document.hidden
}
const moving = computed(() => prefs.animation && visible.value)
watch(popup, (p) => {
  if (p) menu.value = ''
})
const snap = ref('')
const switcher = ref(false)
const switchIndex = ref(0)
function cycle(step: number) {
  if (!opened.value.length) {
    toast('还没有打开的窗口')
    return
  }
  if (!switcher.value)
    switchIndex.value = opened.value.findIndex((a) => a.id === active.value)
  switchIndex.value =
    (switchIndex.value + step + opened.value.length) % opened.value.length
  switcher.value = true
}
function choose(id?: string) {
  if (id) focusApp(id)
  switcher.value = false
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
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggle('search')
  }
  if (e.altKey && (e.code === 'Backquote' || e.key === 'Tab')) {
    e.preventDefault()
    cycle(e.shiftKey ? -1 : 1)
  }
  if (e.key === 'Escape') {
    menu.value = ''
    switcher.value = false
    popup.value = undefined
  }
}
function followLink() {
  if (location.hash === '#/app/scenery') return openScenery()
  clockOpen.value = false
  const stall = stalls.find((id) => location.hash === '#/app/fair/' + id)
  if (stall) return visitFair(stall)
  if (location.hash === '#/app/fair') return visitFair()
  if (location.hash === '#/app/games/flowers') return visitFlowers()
  if (location.hash === '#/app/games/garden') return visitGarden()
  const task = activityLinks.find(
    (link) => location.hash === '#/app/' + link.app + '/' + link.id,
  )
  if (task) return openActivity(task)
  const site = places.find((id) => location.hash === '#/app/outing/' + id)
  if (site) return goOut(site)
  if (location.hash === '#/app/news') newsTab.value = 'daily'
  if (location.hash === '#/app/trending') {
    newsTab.value = 'trending'
    openApp('news')
    return
  }
  if (location.hash.startsWith('#/app/')) {
    const app = apps.find((a) => !a.url && '#/app/' + a.id === location.hash)
    if (app) openApp(app.id)
  }
  if (location.hash.startsWith('#/post/')) openApp('blog')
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
      <button @click="toggle('apps')">应用 <ChevronDown :size="14" /></button>
      <button class="wide" @click="launch('settings')">设置</button>
      <button class="wide" @click="launch('about')">关于</button>
      <button
        v-if="mobile && prefs.petHints"
        class="quest"
        @click="mailReady ? goOut('mail') : launch('treasure')"
        :title="mailReady ? '有新的旅行来信' : '打开寻宝册'"
        :aria-label="
          mailReady
            ? '有新的旅行来信'
            : ripe
              ? '打开寻宝册，' + ripe + ' 株菜可收获'
              : '打开寻宝册'
        "
      >
        <template v-if="mailReady"
          ><Pixel name="letter" /><span>来信</span><i>1</i></template
        >
        <template v-else
          ><Pixel name="treasure" /><span>寻宝</span
          ><i v-if="ripe">{{ ripe }}</i></template
        >
      </button>
      <span class="space"></span>
      <button v-if="opened.length" title="切换窗口 (Alt + `)" @click="cycle(1)">
        <Square :size="15" />{{ opened.length }}
      </button>
      <button title="搜索应用 (Ctrl + K)" @click="toggle('search')">
        <Search />
      </button>
      <button
        v-if="documentSupported"
        class="wide"
        :title="full ? '退出全屏' : '全屏'"
        @click="fullscreen"
      >
        <Minimize v-if="full" /><Maximize v-else />
      </button>
      <span class="status" :title="online ? '在线' : '离线'"
        ><Wifi v-if="online" /><WifiOff v-else
      /></span>
      <BatteryFull class="wide battery" aria-hidden="true" />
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
    </div>
    <Stickies />
    <GiftNotice />
    <Pet
      v-if="prefs.pet"
      :desktop="!clockOpen && !active && !menu && !popup && !switcher"
    />
    <div v-if="switcher" class="switcher" @pointerdown.self="choose()">
      <div>
        <button
          v-for="(app, i) in opened"
          :key="app.id"
          :class="{ highlight: i === switchIndex }"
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
        @pointerdown="drag($event, a.id)"
        @dblclick="windows[a.id].max = !windows[a.id].max"
      >
        <Pixel :name="a.icon" />{{ a.title }}<span class="space"></span>
        <div class="controls" @pointerdown.stop @dblclick.stop>
          <button title="最小化" @click="windows[a.id].hidden = true">
            <Minus />
          </button>
          <button
            class="wide"
            title="最大化 / 还原"
            @click="windows[a.id].max = !windows[a.id].max"
          >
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
    <nav
      v-if="dock.length"
      class="dock"
      :style="{ '--count': dock.length }"
      aria-label="程序坞"
    >
      <button
        v-for="a in dock"
        :key="a.id"
        :aria-label="a.title"
        v-context="() => appMenu(a.id, true)"
        :class="{ running: windows[a.id] }"
        @click="launch(a.id)"
      >
        <span>{{ a.title }}</span><Pixel :name="a.icon" />
      </button>
    </nav>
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
  .bar {
    padding: 0 5px;
  }
  .bar button {
    padding: 0 4px;
  }
  .bar .quest span {
    display: none;
  }
  .bar .brand {
    gap: 5px;
    font-size: 14px;
  }
}
.clock button {
  color: white;
  pointer-events: auto;
}
.clock small {
  position: absolute;
  color: white;
  font: 14px var(--pixel);
  right: -36px;
  top: 15%;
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
.highlight {
  background: #b6dbff;
}
.switcher .pixel {
  width: 44px;
}
@media (max-width: 699px) {
  .dock button {
    width: min(9vw, 46px);
  }
  .dock {
    gap: 1.7vw;
  }
}
.dock button:only-child {
  margin: 0;
}
.dock button:only-child:before {
  display: none;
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
.dock {
  max-width: 96vw;
}
.dock button {
  min-width: 0;
  flex-shrink: 1;
}
@media (max-width: 699px) {
  .dock button {
    width: min(9vw, calc(85vw / var(--count) - 1.5vw), 46px);
  }
}
</style>
