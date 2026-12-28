<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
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
  windows,
  focusApp,
  openApp,
  prefs,
  resize,
  mobile,
  showDesktop,
  localError,
} from './system'
const documentSupported = document.fullscreenEnabled
const menu = ref(''),
  query = ref(''),
  search = ref<HTMLInputElement>()
const now = ref(new Date()),
  online = ref(navigator.onLine),
  full = ref(false)
const time = computed(() => now.value.toTimeString().slice(0, 5))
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
const dock = computed(() => apps.filter((a) => a.dock || windows[a.id]))
const active = computed(
  () =>
    Object.keys(windows)
      .filter((id) => !windows[id].hidden)
      .sort((a, b) => windows[b].z - windows[a].z)[0],
)
const matches = computed(() =>
  apps.filter((a) =>
    (a.title + a.id).toLowerCase().includes(query.value.toLowerCase().trim()),
  ),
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
  query.value = ''
  if (key === 'search') nextTick(() => search.value?.focus())
}
function keydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggle('search')
  }
  if (e.key === 'Escape') menu.value = ''
}
function followLink() {
  if (location.hash.startsWith('#/post/')) openApp('blog')
}
function sync() {
  online.value = navigator.onLine
  full.value = !!document.fullscreenElement
}
async function fullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
let timer: number
resize()
onMounted(() => {
  followLink()
  window.addEventListener('hashchange', followLink)
  timer = window.setInterval(() => (now.value = new Date()), 1000)
  window.addEventListener('keydown', keydown)
  window.addEventListener('resize', resize)
  window.addEventListener('online', sync)
  window.addEventListener('offline', sync)
  document.addEventListener('fullscreenchange', sync)
})
onUnmounted(() => {
  window.removeEventListener('hashchange', followLink)
  clearInterval(timer)
  window.removeEventListener('keydown', keydown)
  window.removeEventListener('resize', resize)
  window.removeEventListener('online', sync)
  window.removeEventListener('offline', sync)
  document.removeEventListener('fullscreenchange', sync)
})
function closeApp(id: string) {
  if (id === 'blog' && location.hash.startsWith('#/post/'))
    history.replaceState(null, '', location.pathname + location.search)
  delete windows[id]
}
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
      win.x = Math.min(innerWidth - w, Math.max(0, x + dx))
      win.y = Math.min(innerHeight - 48, Math.max(40, y + dy))
    }
  }
  handle.onlostpointercapture = () => (handle.onpointermove = null)
}
</script>
<template>
  <main
    :class="['desktop', 'wall' + prefs.wall, { still: !prefs.animation }]"
    @pointerdown="menu = ''"
  >
    <div class="wallpaper"></div>
    <header class="bar" @pointerdown.stop>
      <button
        class="brand"
        @click="home"
        title="显示桌面"
      >
        <img src="/icon.svg" width="23" alt="" /> YPF OS
      </button>
      <button @click="toggle('apps')">应用 <ChevronDown :size="14" /></button>
      <button class="wide" @click="launch('settings')">设置</button>
      <button class="wide" @click="launch('about')">关于</button>
      <span class="space"></span>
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
      <time>{{ time }}</time>
    </header>
    <aside v-if="menu" class="menu" :class="menu" @pointerdown.stop>
      <input
        v-if="menu === 'search'"
        ref="search"
        v-model="query"
        placeholder="搜索应用…"
        @keyup.enter="matches[0] && launch(matches[0].id)"
      />
      <button v-for="a in matches" :key="a.id" @click="launch(a.id)">
        <Pixel :name="a.icon" />{{ a.title }}
      </button>
      <p v-if="!matches.length">没有找到应用</p>
    </aside>
    <div v-if="prefs.clock" class="clock">
      <strong>{{ time }}</strong>
      <div>{{ date }}</div>
    </div>
    <nav class="shortcuts">
      <button
        v-for="a in apps.filter(
          (a) => a.desktop || (mobile && a.id === 'note'),
        )"
        :key="a.id"
        @click="launch(a.id)"
      >
        <Pixel :name="a.icon" /><span>{{ a.title }}</span>
      </button>
    </nav>
    <div v-if="prefs.note" class="sticky">
      <textarea
        aria-label="桌面便签"
        v-model="prefs.text"
        spellcheck="false"
        placeholder="写点什么…"
      ></textarea>
      <svg width="26" viewBox="0 0 11 10" shape-rendering="crispEdges">
        <path
          fill="#ed5d54"
          d="M1 1H5V2H6V1H10V2H11V5H10V6H9V7H8V8H7V9H6V10H5V9H4V8H3V7H2V6H1V5H0V2H1Z"
        />
        <path fill="#fff3bc" d="M2 2H4V3H2V4H1V3H2Z" />
      </svg>
      <small v-if="localError">未保存</small>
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
        <component :is="a.component" :active="active === a.id" />
      </div>
      <div class="grip wide" @pointerdown="drag($event, a.id, true)"></div>
    </section>
    <nav class="dock" aria-label="程序坞">
      <button
        v-for="a in dock"
        :key="a.id"
        :aria-label="a.title"
        :class="{ running: windows[a.id] }"
        @click="launch(a.id)"
      >
        <span>{{ a.title }}</span><Pixel :name="a.icon" />
      </button>
    </nav>
  </main>
</template>

