import { computed, reactive, ref } from 'vue'
import { openApp, prefs } from '../system'

export const fish = [
  { name: '银条鱼', color: '#94cee6' },
  { name: '蜜橘锦鲤', color: '#ff9c40' },
  { name: '青鳉', color: '#51bd9d' },
  { name: '桃花鳑鲏', color: '#fa8296' },
  { name: '蓝鳍鲈', color: '#6599e8' },
  { name: '星夜鳟', color: '#645ec2' },
] as const
export const souvenirs = [
  { name: '松果', color: '#b36a39' },
  { name: '野花', color: '#fe8093' },
  { name: '溪石', color: '#70b9ce' },
  { name: '山顶日出', color: '#ffb841' },
] as const
export type Species = 'cat' | 'dog'
export type Place = 'lake' | 'hike' | 'skip' | 'cabin' | 'album'
export const place = ref<Place>('lake')
export function goOut(to: Place) {
  place.value = to
  openApp('outing')
}

const key = 'ypf-outing-v1'
export const transient = ref(false)
function count(v: unknown, fallback = 0) {
  return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
    ? v
    : fallback
}
function decode(raw: string | null) {
  const d = JSON.parse(raw || '{}') ?? {}
  return {
    buddy: (d.buddy === 'dog' ? 'dog' : 'cat') as Species,
    pupName:
      typeof d.pupName === 'string' && d.pupName.trim()
        ? [...d.pupName.trim()].slice(0, 8).join('')
        : '豆包',
    pupCoat: count(d.pupCoat) % 3,
    catches: fish.map((_, i) => count(d.catches?.[i])),
    finds: souvenirs.map((_, i) => count(d.finds?.[i])),
    cat: count(d.cat),
    dog: count(d.dog),
    treats: count(d.treats, 2),
    best: count(d.best),
    throws: count(d.throws),
  }
}
function read() {
  try {
    return decode(localStorage.getItem(key))
  } catch {
    transient.value = true
    return decode(null)
  }
}
export const trip = reactive(read())
export function syncTrip(event: StorageEvent) {
  if (event.key === key || event.key === null) Object.assign(trip, read())
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(trip))
    transient.value = false
  } catch {
    transient.value = true
  }
}

export const isDog = computed(() => trip.buddy === 'dog')
export const buddyName = computed(() =>
  isDog.value ? trip.pupName : prefs.petName,
)
export const coats = computed(() =>
  isDog.value
    ? ['焦糖柴', '黑芝麻', '奶油白']
    : [
        '橘猫',
        '银虎斑',
        '棕虎斑',
        '暹罗',
        '奶牛猫',
        '黑猫',
        '灰猫',
        '白猫',
        '奶油',
        '玳瑁',
        '三花',
      ],
)
export const shade = computed(() => (isDog.value ? trip.pupCoat : prefs.coat))
export function changeCoat(index: number) {
  if (isDog.value) {
    trip.pupCoat = index
    save()
  } else prefs.coat = index
}
export function rename(value: string) {
  const name = [...value.trim()].slice(0, 8).join('')
  if (!name) return
  if (isDog.value) {
    trip.pupName = name
    save()
  } else prefs.petName = name
}
export function chooseBuddy(id: Species) {
  trip.buddy = id
  save()
}
export const affection = computed(() => trip[trip.buddy])
export const rank = computed(() =>
  affection.value >= 50
    ? '形影不离'
    : affection.value >= 20
      ? '出游搭子'
      : affection.value >= 6
        ? '好朋友'
        : '初次见面',
)
export function bond(points = 1) {
  trip[trip.buddy] += points
  save()
}
export function feed() {
  if (!trip.treats) return false
  trip.treats--
  bond(4)
  return true
}
function collect(list: number[], index: number) {
  if (!Number.isInteger(index) || index < 0 || index >= list.length) return
  list[index]++
  trip.treats++
  bond(2)
}
export function catchFish(index: number) {
  collect(trip.catches, index)
}
export function finishHike(index: number) {
  collect(trip.finds, index)
}
export function recordSkips(n: number) {
  trip.best = Math.max(trip.best, n)
  trip.throws++
  if (n >= 5) trip.treats++
  bond()
}
