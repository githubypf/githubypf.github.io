import { computed, reactive } from 'vue'
import { currentGame, openApp, windows } from '../system'

export const events = [
  {
    id: 'sail',
    title: '纸船漂流',
    hint: '绕开礁石，收集星星',
    color: '#b9eaff',
  },
  {
    id: 'parcel',
    title: '小狗送信',
    hint: '推推邮包，送信到家',
    color: '#ffdfa8',
  },
  {
    id: 'pond',
    title: '荷塘跳跳',
    hint: '按住蓄力，跳上荷叶',
    color: '#c4f1c1',
  },
] as const
export type Challenge = (typeof events)[number]['id']
const prefix = 'ypf-rally-best-'
export const record = reactive<Partial<Record<Challenge, number>>>({})
export const unsaved = reactive(new Set<Challenge>())
export const medals = computed(
  () => events.filter((e) => record[e.id] !== undefined).length,
)
export const wonAll = computed(() => medals.value === events.length)
function read(id: Challenge) {
  try {
    const raw = localStorage.getItem(prefix + id)
    if (raw !== null && Number.isSafeInteger(+raw) && +raw >= 0)
      record[id] = Math.max(record[id] ?? 0, +raw)
    else if (!unsaved.has(id)) delete record[id]
  } catch {
    // A round can still be played with browser storage turned off.
  }
}
function sync(e: StorageEvent) {
  for (const { id } of events)
    if (e.key === null || e.key === prefix + id) read(id)
}
for (const { id } of events) read(id)
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))

export function finish(id: Challenge, score: number) {
  if (!Number.isSafeInteger(score) || score < 0) return
  read(id)
  const best = Math.max(score, record[id] ?? 0)
  record[id] = best
  try {
    localStorage.setItem(prefix + id, String(best))
    unsaved.delete(id)
  } catch {
    unsaved.add(id)
  }
}
export function visitEvent(id?: Challenge) {
  const next = id ?? events.find((e) => record[e.id] === undefined)?.id ?? ''
  if (
    windows.games &&
    currentGame.value &&
    currentGame.value !== next &&
    !window.confirm('游戏中心还有一局游戏。退出这局，去游园会吗？')
  )
    return
  currentGame.value = next
  openApp('games')
}
