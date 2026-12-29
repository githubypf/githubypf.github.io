import { computed, ref } from 'vue'
import { openApp } from '../system'

export const stalls = ['scoop', 'ice', 'sky'] as const
export type Stall = (typeof stalls)[number]
export const stand = ref<Stall | 'gate'>('gate')
export function visitFair(id: Stall | 'gate' = 'gate') {
  stand.value = id
  openApp('fair')
}

const key = 'ypf-fair-v1'
export const volatile = ref(false)

function read() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    return stalls.filter((s) => Array.isArray(saved) && saved.includes(s))
  } catch {
    volatile.value = true
    return []
  }
}

export const stamps = ref(read())
export const finished = computed(() => stamps.value.length === stalls.length)
export function stamp(id: Stall) {
  if (stamps.value.includes(id)) return
  stamps.value.push(id)
  try {
    localStorage.setItem(key, JSON.stringify(stamps.value))
    volatile.value = false
  } catch {
    volatile.value = true
  }
}
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) stamps.value = read()
}
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))
