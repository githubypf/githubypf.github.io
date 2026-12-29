import { computed, ref, shallowRef } from 'vue'
import { now } from '../system'

export interface Task {
  id: string
  title: string
  date: string
  star: boolean
  done: boolean
}

const key = 'ypf-tasks-v1'
export const tasks = shallowRef<Task[]>([])
export const warning = ref('')
export const today = computed(() => {
  const d = now.value
  const pad = (n: number) => String(n).padStart(2, '0')
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
})
export const forToday = computed(() =>
  tasks.value.filter((t) => t.date === today.value),
)
export const todayCount = computed(
  () => forToday.value.filter((t) => !t.done).length,
)

export function validDate(date: unknown): date is string {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return false
  const d = new Date(date)
  return (
    date >= '0001-01-01' &&
    Number.isFinite(d.getTime()) &&
    d.toISOString().startsWith(date)
  )
}
function valid(t: Task) {
  return (
    t &&
    typeof t.id === 'string' &&
    t.id &&
    typeof t.title === 'string' &&
    t.title.trim() &&
    t.title.length <= 40 &&
    validDate(t.date) &&
    typeof t.done === 'boolean' &&
    typeof t.star === 'boolean'
  )
}

let memory = false
function refresh() {
  if (memory) return true
  let raw
  try {
    raw = localStorage.getItem(key)
  } catch {
    memory = true
    warning.value = '浏览器无法读取清单，本次更改只在当前页面生效。'
    return true
  }
  try {
    const data = raw === null ? [] : JSON.parse(raw)
    if (
      !Array.isArray(data) ||
      !data.every(valid) ||
      new Set(data.map((t) => t.id)).size !== data.length
    )
      throw Error()
    tasks.value = data
    warning.value = ''
    return true
  } catch {
    warning.value = '本机清单格式异常，已暂停保存，原始数据仍保留。'
    return false
  }
}

// Only explicit actions write. Re-read inside the lock so other tabs' edits survive.
export async function change(before: Task | null, after: Task | null) {
  function apply() {
    if (!refresh()) return false
    const next = tasks.value.slice()
    const i = next.findIndex((t) => t.id === (before ?? after)?.id)
    if (JSON.stringify(next[i] ?? null) !== JSON.stringify(before)) {
      warning.value = '另一页已更新这件事，本次更改没有覆盖它。'
      return false
    }
    if (!after) next.splice(i, 1)
    else if (!valid(after)) return false
    else if (before) next[i] = after
    else next.unshift(after)
    if (!memory) {
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        warning.value = '保存失败，请检查浏览器的存储空间与权限后重试。'
        return false
      }
    }
    tasks.value = next
    return true
  }
  if (memory || !navigator.locks) return apply()
  try {
    return await navigator.locks.request(key, apply)
  } catch {
    warning.value = '暂时无法访问清单，请稍后重试。'
    return false
  }
}
function sync(e: StorageEvent) {
  if (e.key === key || e.key === null) refresh()
}
refresh()
window.addEventListener('storage', sync)
window.addEventListener('pageshow', refresh)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    window.removeEventListener('storage', sync)
    window.removeEventListener('pageshow', refresh)
  })
