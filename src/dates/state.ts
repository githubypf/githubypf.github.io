import { computed, ref } from 'vue'
import { now } from '../system'

export type Entry = {
  id: string
  title: string
  date: string
  annual: boolean
  color: number
  pinned: boolean
}

export const themes = [
  { name: '桃花', paper: '#ffe1dc', ink: '#943f4b', accent: '#fc766e' },
  { name: '橘子', paper: '#ffebbd', ink: '#804726', accent: '#ffab3d' },
  { name: '薄荷', paper: '#d3efde', ink: '#225a51', accent: '#47bc93' },
  { name: '晴空', paper: '#d4ebff', ink: '#335b91', accent: '#6aa7eb' },
  { name: '紫藤', paper: '#e9dffd', ink: '#614987', accent: '#b297ef' },
]
const key = 'ypf-dates-v1'
export const entries = ref<Entry[]>([])
export const warning = ref('')
let damaged = false
const pad = (n: number) => String(n).padStart(2, '0')
export const today = computed(() => {
  const d = now.value
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
})
// Compare local calendar dates at UTC midnight so DST never changes the count.
function time(date: string) {
  return Date.parse(date + 'T00:00:00Z')
}
export function validDate(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !date.startsWith('0000') &&
    Number.isFinite(time(date)) &&
    new Date(time(date)).toISOString().slice(0, 10) === date
  )
}
export function details(item: Entry, day = today.value) {
  let target = item.date
  if (item.annual && target < day) {
    let year = Number(day.slice(0, 4))
    const inYear = () => {
      const date = year + target.slice(4)
      return validDate(date) ? date : year + '-02-28'
    }
    if (inYear() < day) year++
    target = inYear()
  }
  const delta = (time(target) - time(day)) / 86400000
  const days = Math.abs(delta)
  const prefix = delta > 0 ? '还有' : '已过'
  return {
    target,
    days,
    prefix,
    label: days ? prefix + ' ' + days + ' 天' : '就是今天',
  }
}
export const pinnedDate = computed(() => {
  const entry = entries.value.find((e) => e.pinned)
  return entry ? { title: entry.title, label: details(entry).label } : undefined
})

function read() {
  try {
    const list: Entry[] = JSON.parse(localStorage.getItem(key) ?? '[]')
    const ids = new Set<string>()
    if (!Array.isArray(list)) throw new Error()
    for (const e of list) {
      if (
        !e ||
        typeof e.id !== 'string' ||
        !e.id ||
        ids.has(e.id) ||
        typeof e.title !== 'string' ||
        !e.title.trim() ||
        e.title.length > 32 ||
        typeof e.date !== 'string' ||
        !validDate(e.date) ||
        typeof e.pinned !== 'boolean' ||
        typeof e.annual !== 'boolean' ||
        !Number.isInteger(e.color) ||
        !themes[e.color]
      )
        throw new Error()
      ids.add(e.id)
    }
    entries.value = list
    damaged = false
    warning.value = ''
  } catch {
    damaged = true
    warning.value = '无法读取本机存档，改动仅在本页保留。'
  }
}
read()
function sync(e: StorageEvent) {
  if (e.key === key || e.key === null) read()
}
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))

export function save(entry: Entry, remove = false) {
  const list = entries.value.filter((e) => e.id !== entry.id)
  if (!remove) {
    if (entry.pinned) list.forEach((e) => (e.pinned = false))
    list.unshift({ ...entry })
  }
  entries.value = list
  if (damaged) return
  try {
    localStorage.setItem(key, JSON.stringify(list))
    warning.value = ''
  } catch {
    warning.value = '无法保存到本机，刷新前请导出纪念卡。'
  }
}
