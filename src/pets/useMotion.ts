import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { prefs } from '../system'
import { isDog } from '../outing/trip'
import { fps, lengths, pose, type Action } from './motion'

const stillFrames: Record<Action, number> = {
  idle: 0,
  sleep: 18,
  eat: 7,
  wake: 13,
  pet: 10,
  drag: 0,
  play: 6,
}

// A nap follows the selected companion between the desktop and the cabin.
const nap = ref<'manual' | 'auto'>()

export function useMotion(runIdle: () => boolean, treat?: 'cookie') {
  const action = ref<Action>('idle')
  const frame = ref(0)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = ref(media.matches)
  const hidden = ref(document.hidden)
  const animated = computed(() => prefs.animation && !reduced.value)
  const motion = computed(() =>
    pose(
      action.value,
      animated.value ? frame.value : stillFrames[action.value],
      isDog.value,
      treat ?? (isDog.value ? 'kibble' : 'fish'),
    ),
  )
  let timer: number | undefined
  let began = 0

  function start(next: Action, manual = true) {
    nap.value = next === 'sleep' ? (manual ? 'manual' : 'auto') : undefined
    begin(next)
  }

  function begin(next: Action) {
    action.value = next
    began = performance.now()
    frame.value = 0
    schedule()
  }

  // Read elapsed time rather than queuing frames. Inactive windows need no idle loop.
  function schedule() {
    clearTimeout(timer)
    const state = action.value
    if (hidden.value) return
    const length =
      state === 'sleep' || state === 'idle' || state === 'drag'
        ? 0
        : lengths[state]
    const elapsed = ((performance.now() - began) * fps) / 1000
    if (length && elapsed >= length) return begin('idle')
    if (!animated.value) {
      if (length)
        timer = window.setTimeout(
          schedule,
          Math.ceil(((length - elapsed) * 1000) / fps),
        )
      return
    }
    const step = state === 'idle' ? 2 : 1
    const current = Math.floor(elapsed / step) * step
    frame.value =
      state === 'sleep' && current >= 12 ? 12 + ((current - 12) % 36) : current
    const resting = state === 'idle' || (state === 'sleep' && current >= 12)
    if (resting && !runIdle()) return
    timer = window.setTimeout(
      schedule,
      Math.ceil(((current + step - elapsed) * 1000) / fps),
    )
  }
  function visibility() {
    hidden.value = document.hidden
  }
  function preference() {
    reduced.value = media.matches
  }
  watch([hidden, animated, runIdle], schedule)
  watch(nap, (rest) => {
    if (rest && action.value !== 'sleep') begin('sleep')
    else if (!rest && action.value === 'sleep') begin('wake')
  })
  watch(isDog, () => start('idle'), { flush: 'sync' })
  onMounted(() => {
    document.addEventListener('visibilitychange', visibility)
    media.addEventListener('change', preference)
    begin(nap.value ? 'sleep' : 'idle')
  })
  onUnmounted(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', visibility)
    media.removeEventListener('change', preference)
  })
  return {
    action,
    motion,
    animated,
    start,
    manualNap: computed(() => nap.value === 'manual'),
  }
}
