import { computed, reactive, ref } from 'vue'
import { now, openApp, prefs } from '../system'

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
export const shells = ['桃心贝', '蓝海星', '寄居蟹', '白珍珠']
export const badges = ['烤棉花糖', '星座图', '萤火灯']
export const skies = ['auto', 'clear', 'rain', 'dusk', 'night', 'snow'] as const
export type Sky = (typeof skies)[number]
export type Species = 'cat' | 'dog'
export const places = [
  'map',
  'lake',
  'hike',
  'skip',
  'beach',
  'camp',
  'cabin',
  'album',
  'mail',
  'birds',
] as const
export type Place = (typeof places)[number]
export const place = ref<Place>('map')
export const requestedSpot = ref<number>()
export function goOut(to: Place) {
  place.value = to
  openApp('outing')
}

const key = 'ypf-outing-v1'
export const destinations = ['海上小火车', '枫叶温泉乡', '雪山极光']
export const durations = [30, 60, 120]
export const mailCount = destinations.length * 2
export function sender(index: number): Species {
  return index < destinations.length ? 'cat' : 'dog'
}
export function senderName(index: number) {
  return sender(index) === 'cat' ? prefs.petName : trip.pupName
}
export const transient = ref(false)
function count(v: unknown, fallback = 0) {
  return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
    ? v
    : fallback
}
function decode(raw: string | null) {
  const d = JSON.parse(raw || '{}') ?? {}
  const letters = Array.from({ length: mailCount }, (_, i) =>
    count(d.letters?.[i]),
  )
  const slot = count(d.envelope?.slot, -1)
  const due = count(d.envelope?.due)
  return {
    buddy: (d.buddy === 'dog' ? 'dog' : 'cat') as Species,
    pupName:
      typeof d.pupName === 'string' && d.pupName.trim()
        ? [...d.pupName.trim()].slice(0, 8).join('')
        : '豆包',
    pupCoat: count(d.pupCoat) % 3,
    catches: fish.map((_, i) => count(d.catches?.[i])),
    tankTheme: count(d.tankTheme) % 3,
    meals: fish.map((_, i) => count(d.meals?.[i])),
    restingFish: fish.map((_, i) => d.restingFish?.[i] === true),
    finds: souvenirs.map((_, i) => count(d.finds?.[i])),
    shells: shells.map((_, i) => count(d.shells?.[i])),
    badges: badges.map((_, i) => count(d.badges?.[i])),
    decor: [0, 1, 2, 3].map((i) => count(d.decor?.[i]) % 5),
    letters,
    envelope:
      slot >= 0 && slot < mailCount && !letters[slot] && due > 0
        ? { slot, due }
        : null,
    sky: (skies.find((s) => s === d.sky) ?? 'auto') as Sky,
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
export function setReef(index: number) {
  if (index < 0 || index >= 3 || !Number.isInteger(index)) return
  trip.tankTheme = index
  save()
}
export function fedFish(index: number) {
  if (!fish[index]) return
  trip.meals[index]++
  save()
}
export function flipFish(index: number) {
  if (!fish[index]) return
  trip.restingFish[index] = !trip.restingFish[index]
  save()
}
export const secondsLeft = computed(() =>
  trip.envelope
    ? Math.max(0, Math.ceil((trip.envelope.due - now.value.getTime()) / 1000))
    : 0,
)
export const mailReady = computed(
  () => !!trip.envelope && secondsLeft.value === 0,
)
export function sendLetter(slot: number) {
  if (
    trip.envelope ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= mailCount ||
    trip.letters[slot]
  )
    return
  trip.envelope = {
    slot,
    due: Date.now() + 1000 * durations[slot % destinations.length],
  }
  save()
}
export function receiveLetter() {
  if (!trip.envelope || !mailReady.value) return
  const { slot, due } = trip.envelope
  if (Date.now() < due || trip.letters[slot]) return
  trip.letters[slot] = due
  trip.envelope = null
  trip[sender(slot)] += 3
  trip.treats += 2
  save()
  return slot
}
export const collected = computed(() =>
  [trip.catches, trip.finds, trip.shells, trip.badges].reduce(
    (n, a) => n + a.filter(Boolean).length,
    0,
  ),
)
export const total =
  fish.length + souvenirs.length + shells.length + badges.length
export const mountainComplete = computed(
  () => trip.catches.every(Boolean) && trip.finds.every(Boolean),
)
export function chooseSky(sky: Sky) {
  trip.sky = sky
  save()
}
export function decorate(category: number, variant: number) {
  if (
    !(category in trip.decor) ||
    !Number.isInteger(variant) ||
    variant < 0 ||
    variant > 4
  )
    return
  trip.decor[category] = variant
  save()
}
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
export function beachFind(index: number) {
  collect(trip.shells, index)
}
export function campFind(index: number) {
  collect(trip.badges, index)
}
export function recordSkips(n: number) {
  trip.best = Math.max(trip.best, n)
  trip.throws++
  if (n >= 5) trip.treats++
  bond()
}
