import { computed, ref } from 'vue'

// Each half of the list has its own habitat, woodland or water.
export const species = [
  [
    '银喉长尾山雀',
    '蓬松的小团子，后面拖着一把长长的扇子。',
    '#fdfbf4',
    '#eee2d8',
    '#50424a',
  ],
  [
    '红嘴蓝鹊',
    '蓝尾巴一翘，红色的嘴尖就露了出来。',
    '#36405a',
    '#fff8dc',
    '#4575cf',
  ],
  ['黄鹂', '树叶间闪过一抹柠檬黄。', '#ffdd37', '#fff16e', '#343849'],
  ['麻雀', '栗色小帽子，脸颊上还点着一颗痣。', '#ac6236', '#fff3d4', '#975236'],
  ['普通翠鸟', '像溪水里溅起的一颗蓝宝石。', '#19ced3', '#ff9644', '#2473ba'],
  ['白鹡鸰', '站在浅滩上，一刻不停地点尾巴。', '#fcfff3', '#eff1eb', '#3f4b65'],
  [
    '红尾水鸲',
    '顺着水声找，石头上有一簇橘红的小火苗。',
    '#47698b',
    '#607ea0',
    '#293e62',
  ],
  [
    '河乌',
    '巧克力色的身影，在水边做起了深蹲。',
    '#885244',
    '#c38562',
    '#523949',
  ],
]

export const perches = [
  [42, 44],
  [90, 65],
  [230, 64],
  [278, 43],
  [60, 111],
  [133, 119],
  [184, 99],
  [264, 125],
]

type Shot = { count: number; spot: number; light: number }
const key = 'ypf-birds-v1'
export const temporary = ref(false)
function load() {
  let saved: unknown
  try {
    saved = JSON.parse(localStorage.getItem(key) || '[]')
  } catch (error) {
    temporary.value = !(error instanceof SyntaxError)
  }
  return species.map((_, i): Shot | null => {
    const item = Array.isArray(saved) && saved[i]
    return item &&
      Number.isSafeInteger(item.count) &&
      item.count > 0 &&
      Number.isInteger(item.spot) &&
      item.spot >= 0 &&
      item.spot < perches.length &&
      Math.floor(item.spot / 4) === Math.floor(i / 4)
      ? {
          count: item.count,
          spot: item.spot,
          light: [1, 2].includes(item.light) ? item.light : 0,
        }
      : null
  })
}
export const album = ref(load())
export const birdCount = computed(() => album.value.filter(Boolean).length)
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) album.value = load()
}
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))
export function record(i: number, spot: number, light: number) {
  album.value[i] = {
    spot,
    light,
    count: Math.min(99999, (album.value[i]?.count || 0) + 1),
  }
  try {
    localStorage.setItem(key, JSON.stringify(album.value))
    temporary.value = false
  } catch {
    temporary.value = true
  }
}
