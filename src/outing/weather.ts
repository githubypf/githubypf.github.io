import { computed, onMounted, onUnmounted, ref } from 'vue'
import { trip, type Sky } from './trip'

export const skyNames = {
  auto: '随时间',
  clear: '晴天',
  rain: '小雨',
  dusk: '晚霞',
  night: '星夜',
  snow: '飘雪',
}
const time = ref(new Date())

export function followSky() {
  let timer: number
  const update = () => {
    time.value = new Date()
  }
  onMounted(() => {
    update()
    timer = window.setInterval(update, 60000)
    document.addEventListener('visibilitychange', update)
  })
  onUnmounted(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', update)
  })
}

// This is the island's own climate. No geolocation or weather service is used.
export const weather = computed<Exclude<Sky, 'auto'>>(() => {
  if (trip.sky !== 'auto') return trip.sky
  const t = time.value,
    h = t.getHours()
  if (h < 6 || h >= 20) return 'night'
  if (h >= 17) return 'dusk'
  const cycle = (t.getDate() + t.getMonth() + Math.floor(h / 3)) % 6
  if (cycle !== 0) return 'clear'
  return [11, 0, 1].includes(t.getMonth()) ? 'snow' : 'rain'
})
