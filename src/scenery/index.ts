import { computed, defineAsyncComponent, ref } from 'vue'
import { now, prefs } from '../system'

export const Field = defineAsyncComponent(() => import('./Field.vue'))
export const Bay = defineAsyncComponent(() => import('./Bay.vue'))
export const landscapes = [
  { id: 4, title: '风车花田', art: Field },
  { id: 5, title: '星夜海湾', art: Bay },
]
export const classic = ['夏日', '樱色', '暮蓝']
export const walls = [
  ...classic.map((title, id) => ({ id, title })),
  ...landscapes,
  { id: 6, title: '跟随昼夜' },
]
export const night = computed(() => {
  const hour = now.value.getHours()
  return hour < 6 || hour >= 18
})
export function byTime(id: number) {
  return id === 6 ? (night.value ? 5 : 4) : id
}
export const landscape = computed(() =>
  landscapes.find((scene) => scene.id === byTime(prefs.wall)),
)
export function shuffleWallpaper() {
  const choice = walls.filter(
    (item) => item.id !== 6 && item.id !== byTime(prefs.wall),
  )
  prefs.wall = choice[Math.floor(Math.random() * choice.length)].id
}

export const clockOpen = ref(false)
export function openScenery() {
  clockOpen.value = true
}
