import { computed, ref, shallowRef } from 'vue'
import { currentGame, now, openApp, prefs, windows } from './system'
import { load, saveKey, type Garden } from './games/garden'
import { showFlowers } from './games/flowers/garden'
import { toast } from './context'

const key = 'ypf-treasure-v1'
export const stamps = ['garden', 'heart', 'clock'] as const
export const stories = {
  heart: '2026-12-27-pixel',
  clock: '2026-12-28-welcome',
}
export type Story = keyof typeof stories
type Stamp = (typeof stamps)[number]
export const found = ref<Stamp[]>([])
export const complete = computed(() => found.value.length === stamps.length)
export const wearingHat = computed(() => complete.value && prefs.strawHat)
export const temporary = ref(false)

function restore(raw: string | null) {
  try {
    const saved = JSON.parse(raw || '[]')
    if (Array.isArray(saved))
      found.value = stamps.filter((id) => saved.includes(id))
  } catch {
    temporary.value = true
  }
}

export function discover(id: Stamp, silent = false) {
  if (found.value.includes(id)) return false
  found.value.push(id)
  try {
    localStorage.setItem(key, JSON.stringify(found.value))
  } catch {
    temporary.value = true
  }
  if (!silent && id === 'garden')
    toast(
      complete.value
        ? '集齐了！去寻宝册看看新草帽吧'
        : '第一篮菜 · 已收进寻宝册',
    )
  return true
}

// Only watch actual saves. A first visit to the desktop must not start a farm.
const readyTimes = shallowRef<number[]>([])
export const ripe = computed(
  () => readyTimes.value.filter((t) => t <= now.value.getTime()).length,
)
export function reportGarden(g: Garden | null) {
  readyTimes.value = g?.plots.flatMap((p) => (p ? [p.ready] : [])) ?? []
  if (g && g.sold > 0) discover('garden', true)
}

function readGarden(raw: string | null) {
  try {
    reportGarden(raw ? load(raw) : null)
  } catch {
    reportGarden(null)
  }
}
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) restore(event.newValue)
  if (event.key === saveKey || event.key === null) readGarden(event.newValue)
}
export function followProgress() {
  try {
    restore(localStorage.getItem(key))
    readGarden(localStorage.getItem(saveKey))
  } catch {
    temporary.value = true
  }
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
}

export function visitGarden() {
  enterGarden(false)
}
export function visitFlowers() {
  enterGarden(true)
}
function enterGarden(flowers: boolean) {
  if (
    windows.games &&
    currentGame.value &&
    currentGame.value !== 'garden' &&
    !window.confirm('游戏中心还有一局游戏。退出这局，去晴天菜园吗？')
  )
    return
  showFlowers.value = flowers
  currentGame.value = 'garden'
  openApp('games')
}
