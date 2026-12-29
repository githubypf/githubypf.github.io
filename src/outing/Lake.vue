<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Fish, LifeBuoy } from 'lucide-vue-next'
import LakeArt from './LakeArt.vue'
import FishArt from './FishArt.vue'
import { weather } from './weather'
import { openApp } from '../system'
import SkyMenu from './SkyMenu.vue'
import WeatherLayer from './WeatherLayer.vue'
import { catchFish, fish, trip, requestedSpot } from './trip'

const props = defineProps<{ active: boolean }>()
const spots = ['浅滩', '水草', '深水']
const spot = ref(0)
const state = ref<'ready' | 'waiting' | 'bite' | 'early' | 'late' | 'caught'>(
  'ready',
)
const landed = ref(0)
const first = ref(false)
const busy = computed(() => state.value === 'waiting' || state.value === 'bite')
const paused = ref(false)
const biteMs = 3600
let timer: number,
  deadline = 0,
  left = 0
const instructions = computed(() => {
  if (paused.value) return ['先歇一会儿', '鱼还在等你呢。', '继续钓鱼']
  switch (state.value) {
    case 'waiting':
      return ['等鱼咬钩…', '看着浮漂，等感叹号出现。', '提前收竿']
    case 'bite':
      return ['咬钩啦！', '现在点水面或按提竿。', '快提竿！']
    case 'early':
      return ['只钓上来一团水草', '别心急，等感叹号出现再提竿。', '再抛一竿']
    case 'late':
      return ['扑通，鱼溜走了', '下次看到感叹号就提竿吧。', '再抛一竿']
    case 'caught':
      return [
        '钓到了' + fish[landed.value].name + '！',
        (first.value
          ? '点亮新图鉴'
          : '累计钓到 ' + trip.catches[landed.value] + ' 条') +
          ' · 伙伴饼干 +1',
        '再抛一竿',
      ]
    default:
      return [
        weather.value === 'rain'
          ? '雨天咬钩更快'
          : weather.value === 'night'
            ? '深水里有星夜鳟出没'
            : '找个地方坐下来吧',
        '抛竿后，等浮漂上出现「!」再提竿。',
        '抛竿',
      ]
  }
})

function schedule(ms: number) {
  deadline = performance.now() + ms
  timer = window.setTimeout(() => {
    if (state.value === 'waiting') {
      state.value = 'bite'
      schedule(biteMs)
    } else state.value = 'late'
  }, ms)
}
function pause() {
  if (!busy.value || paused.value) return
  clearTimeout(timer)
  left = Math.max(0, deadline - performance.now())
  paused.value = true
}
function cast() {
  if (!props.active || document.hidden) return
  if (paused.value) {
    paused.value = false
    schedule(left)
  } else if (!busy.value) {
    state.value = 'waiting'
    schedule(
      (1500 + Math.random() * 2000) * (weather.value === 'rain' ? 0.6 : 1),
    )
  } else {
    clearTimeout(timer)
    if (state.value === 'waiting') state.value = 'early'
    else if (performance.now() >= deadline) state.value = 'late'
    else {
      const chance = weather.value === 'night' && spot.value === 2 ? 0.72 : 0.4
      const index = spot.value * 2 + (Math.random() < chance ? 1 : 0)
      landed.value = index
      first.value = !trip.catches[index]
      state.value = 'caught'
      catchFish(index)
    }
  }
}
function select(i: number) {
  // The fish tank can request a new spot while the current cast is paused.
  if (i === spot.value) return
  clearTimeout(timer)
  paused.value = false
  spot.value = i
  state.value = 'ready'
}
watch(
  [requestedSpot, () => props.active],
  ([index, active]) => {
    if (active && index !== undefined) {
      select(index)
      requestedSpot.value = undefined
    }
  },
  { immediate: true },
)
watch(
  () => props.active,
  (active) => {
    if (!active) pause()
  },
)
onMounted(() => {
  document.addEventListener('visibilitychange', pause)
  window.addEventListener('blur', pause)
})
onUnmounted(() => {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', pause)
  window.removeEventListener('blur', pause)
})
</script>
<template>
  <div class="fishing" :class="{ frozen: paused || !active }">
    <div class="scene">
      <LakeArt
        :spot="spot"
        :casting="busy"
        :bite="state === 'bite'"
        :landed="state === 'caught' ? landed : -1"
      />
      <WeatherLayer :active="active && !paused" />
      <button
        class="water"
        tabindex="-1"
        :aria-label="instructions[2] + '（水面）'"
        @click="cast"
      >
        <span v-if="paused">已暂停 · 点这里继续</span>
      </button>
      <button class="fish-tank" @click="openApp('aquarium')">
        <Pixel name="aquarium" />鱼缸
      </button>
      <SkyMenu class="lake-sky" />
    </div>
    <div class="spots" role="group" aria-label="钓点，每处有两种鱼">
      <button
        v-for="(label, i) in spots"
        :key="label"
        :aria-pressed="spot === i"
        :disabled="busy"
        @click="select(i)"
      >
        {{ label }}
        <span class="shoal">
          <FishArt
            v-for="j in [2 * i, 2 * i + 1]"
            :key="j"
            :index="j"
            :class="{ unknown: !trip.catches[j] }"
          />
        </span>
        <span class="sr"
          >{{ trip.catches[i * 2] ? fish[i * 2].name : '待发现' }}、{{
            trip.catches[i * 2 + 1] ? fish[i * 2 + 1].name : '待发现'
          }}</span
        >
      </button>
    </div>
    <div class="rod-panel">
      <div role="status">
        <b>{{ instructions[0] }}</b>
        <small>{{ instructions[1] }}</small>
      </div>
      <button
        class="reel"
        :class="{ urgent: !paused && state === 'bite' }"
        @click="cast"
        @keydown.enter="$event.repeat && $event.preventDefault()"
      >
        <Fish v-if="state === 'bite'" :size="19" /><LifeBuoy
          v-else
          :size="18"
        />
        {{ instructions[2] }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.fishing {
  color: #233446;
  user-select: none;
  touch-action: manipulation;
}
.scene {
  position: relative;
  border: 2px solid #263549;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 3px #263549;
}
.water {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lake-sky {
  position: absolute;
  top: 7px;
  right: 8px;
}
.fish-tank {
  position: absolute;
  top: 7px;
  left: 8px;
  background: #fffdec;
  border: 1.5px solid #293447;
  border-radius: 8px;
  height: 32px;
  padding: 0 7px;
  font-size: 13px;
  font-weight: bold;
}
.fish-tank .pixel {
  width: 20px;
}
.fish-tank:hover {
  background: #ffde8e;
}
.water span {
  background: #122d48e8;
  color: #fff4c8;
  padding: 9px 16px;
  border: 2px solid white;
  border-radius: 20px;
}
.frozen :deep(*) {
  animation-play-state: paused !important;
}
.spots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 16px 0;
}
.spots button {
  background: #fffef9;
  border: 2px solid #c9c4a8;
  border-radius: 10px;
  font-size: 14px;
  font-weight: bold;
  padding: 6px;
  gap: 14px;
}
.spots button:disabled {
  opacity: 0.7;
}
.spots button[aria-pressed='true'] {
  background: #c7f1e4;
  border-color: #286357;
  color: #184b40;
  opacity: 1;
}
.shoal {
  display: flex;
  gap: 4px;
}
.shoal svg {
  width: clamp(22px, 4.7cqw, 38px);
}
.unknown {
  filter: brightness(0.13) saturate(0.1);
  opacity: 0.28;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.rod-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 50px;
}
.rod-panel b {
  display: block;
  font-size: clamp(15px, 2.4cqw, 18px);
}
.rod-panel small {
  color: #46586a;
  font-size: 13px;
}
.reel {
  flex: none;
  background: #ffd26e;
  color: #472f18;
  font-weight: bold;
  border: 2px solid #452f25;
  border-radius: 11px;
  box-shadow:
    0 3px #452f25,
    inset 0 3px #ffffff5c;
  width: clamp(115px, 23cqw, 190px);
  height: 46px;
}
.urgent {
  background: #fa7556;
  color: #321b1c;
}
.reel:active {
  transform: translateY(2px);
  box-shadow: 0 1px #452f25;
}
.reel:hover,
.spots button:hover:not(:disabled) {
  filter: brightness(1.05);
}
@container (max-width:520px) {
  .spots {
    gap: 6px;
  }
  .spots button {
    flex-direction: column;
    gap: 2px;
    padding: 4px 2px;
  }
  .shoal svg {
    width: 30px;
  }
  .rod-panel small {
    display: block;
    font-size: 12px;
    line-height: 1.55;
    margin-top: 3px;
  }
  .reel {
    font-size: 14px;
    gap: 4px;
  }
}
</style>
