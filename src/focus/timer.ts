import { computed, reactive, ref, watch } from 'vue'
import { now } from '../system'

type Phase = 'focus' | 'break'
type Status = 'idle' | 'running' | 'paused' | 'finished'
const key = 'ypf-focus-v1'
export const volatileTimer = ref(false)

function positive(v: unknown, fallback = 0, max = Number.MAX_SAFE_INTEGER) {
  return typeof v === 'number' && Number.isSafeInteger(v) && v > 0 && v <= max
    ? v
    : fallback
}
function read() {
  let d
  try {
    d = JSON.parse(localStorage.getItem(key) || '{}') ?? {}
  } catch {
    d = {}
    volatileTimer.value = true
  }
  const total = positive(d.total, 0, 7200000)
  const deadline = positive(d.deadline, 0, 8640000000000000)
  const left = positive(d.left, 0, total)
  let status: Status = 'idle'
  if (
    total &&
    (d.status === 'finished' ||
      (d.status === 'paused' && left) ||
      (d.status === 'running' && deadline))
  )
    status = d.status
  return {
    task: typeof d.task === 'string' ? d.task.slice(0, 40) : '',
    work: positive(d.work, 25, 120),
    rest: positive(d.rest, 5, 60),
    phase: (d.phase === 'break' ? 'break' : 'focus') as Phase,
    status,
    total,
    deadline,
    left,
    trial: d.trial === true,
    date: typeof d.date === 'string' ? d.date : '',
    rounds: positive(d.rounds),
    minutes: positive(d.minutes),
  }
}
export const timer = reactive(read())
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(timer))
    volatileTimer.value = false
  } catch {
    volatileTimer.value = true
  }
}
export function taskName(text: string) {
  timer.task = text.slice(0, 40)
  save()
}
export function duration(which: 'work' | 'rest', n: number) {
  timer[which] = positive(n, timer[which], which === 'work' ? 120 : 60)
  save()
}
const time = ref(Date.now())
export const today = computed(
  () => new Date(time.value).toDateString() === timer.date,
)
export const remaining = computed(() => {
  if (timer.status === 'idle') return timer.work * 60000
  if (timer.status === 'running')
    return Math.max(0, Math.min(timer.total, timer.deadline - time.value))
  return timer.left
})
export const progress = computed(() =>
  timer.status === 'idle' ? 0 : 1 - remaining.value / timer.total,
)
export const digits = computed(() => {
  const seconds = Math.ceil(remaining.value / 1000)
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
})
export const title = computed(() => (timer.phase === 'focus' ? '专注' : '休息'))
export const focusBadge = computed(() => {
  switch (timer.status) {
    case 'running':
      return digits.value
    case 'paused':
      return '已暂停'
    case 'finished':
      return title.value + '完成'
    default:
      return ''
  }
})

function check() {
  time.value = Date.now()
  if (timer.status !== 'running' || time.value < timer.deadline) return
  // A second tab may have already finished, paused or reset this round.
  if (!volatileTimer.value) {
    Object.assign(timer, read())
    if (timer.status !== 'running' || time.value < timer.deadline) return
  }
  if (timer.phase === 'focus' && !timer.trial) {
    const date = new Date(timer.deadline).toDateString()
    if (timer.date !== date) {
      timer.date = date
      timer.minutes = 0
      timer.rounds = 0
    }
    timer.minutes += Math.round(timer.total / 60000)
    timer.rounds++
  }
  // The totals and the consumed deadline are written in one snapshot.
  timer.status = 'finished'
  timer.left = timer.deadline = 0
  save()
}
export function start(phase: Phase = 'focus', trial = false) {
  if (timer.status === 'running' || timer.status === 'paused') return
  timer.phase = phase
  timer.trial = trial
  const work = phase === 'focus'
  timer.total = trial
    ? work
      ? 10000
      : 5000
    : (work ? timer.work : timer.rest) * 60000
  time.value = Date.now()
  timer.deadline = time.value + timer.total
  timer.status = 'running'
  save()
}
export function toggle() {
  check()
  if (timer.status === 'running') {
    timer.left = remaining.value
    timer.status = 'paused'
    timer.deadline = 0
  } else if (timer.status === 'paused') {
    timer.deadline = time.value + timer.left
    timer.status = 'running'
  } else return
  save()
}
export function reset() {
  check()
  timer.status = 'idle'
  timer.phase = 'focus'
  timer.trial = false
  timer.left = timer.total = timer.deadline = 0
  save()
}
function restore(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    Object.assign(timer, read())
    check()
  }
}
check()
const stopClock = watch(now, check)
window.addEventListener('storage', restore)
document.addEventListener('visibilitychange', check)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    stopClock()
    window.removeEventListener('storage', restore)
    document.removeEventListener('visibilitychange', check)
  })
