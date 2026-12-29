import { computed, reactive, ref } from 'vue'
import { now } from '../../system'

export const flowers = [
  { name: '小雏菊', seconds: 12 },
  { name: '郁金香', seconds: 24 },
  { name: '薰衣草', seconds: 40 },
]
export const butterflies = [
  { name: '奶油蝶', color: '#ffcb4e', spot: '#fffccd' },
  { name: '薄荷蝶', color: '#36c794', spot: '#d9ff92' },
  { name: '蜜桃蝶', color: '#f47688', spot: '#ffddba' },
  { name: '焰尾蝶', color: '#ed643b', spot: '#ffcb31' },
  { name: '晴空蝶', color: '#41aeef', spot: '#a3fcfd' },
  { name: '星月蝶', color: '#9966eb', spot: '#fff480' },
]
export type Pot = {
  seed: number
  ready: number
  watered: boolean
  visitor: number
  recorded: boolean
}
const key = 'ypf-flowers-v1'
export const fleeting = ref(false)
export const showFlowers = ref(false)

function read() {
  let data: { pots?: (Pot | null)[]; album?: number[] } | undefined
  try {
    data = JSON.parse(localStorage.getItem(key) || '{}')
  } catch {
    fleeting.value = true
  }
  const album = butterflies.map((_, i) => {
    const n = data?.album?.[i] ?? 0
    return Number.isSafeInteger(n) && n > 0 ? n : 0
  })
  const pots = Array.from({ length: 3 }, (_, i): Pot | null => {
    const p = data?.pots?.[i]
    if (
      !p ||
      !Number.isInteger(p.seed) ||
      !flowers[p.seed] ||
      !Number.isInteger(p.visitor) ||
      Math.floor(p.visitor / 2) !== p.seed ||
      !Number.isSafeInteger(p.ready) ||
      p.ready < 0
    )
      return null
    return {
      seed: p.seed,
      visitor: p.visitor,
      ready: Math.min(p.ready, Date.now() + flowers[p.seed].seconds * 1000),
      watered: p.watered === true,
      recorded: p.recorded === true,
    }
  })
  return { album, pots }
}
export const nursery = reactive(read())
export const visitors = computed(
  () =>
    nursery.pots.filter(
      (p) => p && !p.recorded && p.ready <= now.value.getTime(),
    ).length,
)
export const butterflyCount = computed(
  () => nursery.album.filter((n) => n > 0).length,
)
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) Object.assign(nursery, read())
}
if (typeof window !== 'undefined') window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(nursery))
    fleeting.value = false
  } catch {
    fleeting.value = true
  }
}
function nextVisitor(seed: number) {
  // Include guests already on their way so two matching sprouts bring both varieties.
  const totals = nursery.album.slice()
  for (const p of nursery.pots) if (p && !p.recorded) totals[p.visitor]++
  const first = seed * 2
  return totals[first] <= totals[first + 1] ? first : first + 1
}
export function tendFlower(slot: number, seed: number) {
  const pot = nursery.pots[slot]
  const now = Date.now()
  if (!pot || pot.recorded) {
    nursery.pots[slot] = {
      seed,
      ready: now + flowers[seed].seconds * 1000,
      watered: false,
      visitor: nextVisitor(seed),
      recorded: false,
    }
    save()
    return '种好' + flowers[seed].name + '啦！再点花盆浇水，等待时间减半。'
  }
  if (pot.ready <= now) {
    pot.recorded = true
    const fresh = nursery.album[pot.visitor] === 0
    nursery.album[pot.visitor]++
    save()
    const name = butterflies[pot.visitor].name
    if (fresh && butterflyCount.value === butterflies.length)
      return '拍到' + name + '，六种蝴蝶都集齐啦！'
    return (
      name + (fresh ? '第一次来！已收入图鉴。' : '又来啦！相册里多了一张照片。')
    )
  }
  if (pot.watered) return '花儿喝饱水了，等一等小客人吧。'
  pot.watered = true
  pot.ready = now + Math.ceil((pot.ready - now) / 2)
  save()
  return '浇好水了，花开之后点蝴蝶拍照。'
}
