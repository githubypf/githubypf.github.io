<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import MoleArt from './MoleArt.vue'
const props = defineProps<{ active: boolean }>()
const state = ref<'ready' | 'playing' | 'paused' | 'over'>('ready')
const target = ref(-1),
  score = ref(0),
  remaining = ref(30000),
  best = ref(0),
  hit = ref(-1)
const key = 'ypf.games.moles'
try {
  best.value = Number(localStorage.getItem(key)) || 0
} catch {}
const label = computed(
  () =>
    ({ ready: '开始', playing: '暂停', paused: '继续', over: '再玩一次' })[
      state.value
    ],
)
let last = 0,
  next = 0,
  timer: number | undefined,
  previous = -1
function spawn() {
  let index = Math.floor(Math.random() * 9)
  if (index === previous) index = (index + 1) % 9
  previous = target.value = index
  hit.value = -1
  next = 850 - (30000 - remaining.value) / 100
}
function tick() {
  if (state.value !== 'playing') return
  const now = performance.now(),
    elapsed = now - last
  last = now
  remaining.value = Math.max(0, remaining.value - elapsed)
  next -= elapsed
  if (remaining.value === 0) {
    clearInterval(timer)
    state.value = 'over'
    target.value = hit.value = -1
  } else if (next <= 0) spawn()
}
function pause() {
  if (state.value !== 'playing') return
  clearInterval(timer)
  state.value = 'paused'
}
function play() {
  if (state.value === 'playing') {
    pause()
    return
  }
  if (state.value !== 'paused') {
    remaining.value = 30000
    score.value = 0
  }
  spawn()
  last = performance.now()
  state.value = 'playing'
  timer = window.setInterval(tick, 40)
}
function tap(i: number) {
  if (state.value !== 'playing' || target.value !== i) return
  tick()
  if (i !== target.value) return
  target.value = -1
  hit.value = i
  next = 210
  score.value++
  if (score.value > best.value) {
    best.value = score.value
    try {
      localStorage.setItem(key, String(best.value))
    } catch {}
  }
}
watch(
  () => props.active,
  (a) => {
    if (!a) pause()
  },
)
onMounted(() => {
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', pause)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('blur', pause)
  document.removeEventListener('visibilitychange', pause)
})
</script>
<template>
  <div class="arcade">
    <div class="stats">
      <b>得分 {{ score }}</b
      ><span>最佳 {{ best }}</span
      ><span class="space"></span
      ><button class="btn primary" @click="play">{{ label }}</button>
    </div>
    <div class="field">
      <button
        v-for="i in 9"
        :key="i"
        :aria-label="
          state === 'playing' && target === i - 1 ? '地鼠' : '洞口 ' + i
        "
        @click="tap(i - 1)"
      >
        <MoleArt v-if="state === 'playing' && target === i - 1" />
        <b v-if="state === 'playing' && hit === i - 1">+1</b>
      </button>
      <div v-if="state !== 'playing'" class="banner">
        <MoleArt v-if="state === 'ready'" />
        <strong>{{
          state === 'over'
            ? '时间到！得分 ' + score
            : state === 'paused'
              ? '已暂停'
              : '打地鼠'
        }}</strong>
        <button class="btn primary" @click="play">
          {{
            state === 'paused'
              ? '继续挑战'
              : state === 'over'
                ? '再来一局'
                : '开始挑战'
          }}
        </button>
      </div>
    </div>
    <div class="progress">
      <div :style="{ width: remaining / 300 + '%' }"></div>
    </div>
    <p class="rule">
      剩余 {{ Math.ceil(remaining / 1000) }} 秒 · 点中冒头的地鼠得 1 分。
    </p>
  </div>
</template>
<style scoped>
.field {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  background:
    radial-gradient(#85bd57 12%, transparent 14%) 0 0/19px 17px,
    #b6e97a;
  border: 3px solid #284641;
  border-radius: 16px;
  box-shadow: inset 0 -7px #7cb559;
  aspect-ratio: 1.13;
  padding: 4px 8px 14px;
  touch-action: manipulation;
  overflow: hidden;
}
.field > button {
  position: relative;
  align-items: end;
  padding-bottom: 7%;
  min-height: 0;
}
.field > button:before {
  content: '';
  position: absolute;
  bottom: 6%;
  width: 78%;
  height: 25%;
  background: #49293a;
  border-radius: 50%;
  box-shadow:
    0 4px #f4cb70,
    inset 0 5px #301c31;
}
.field svg {
  width: 78%;
  z-index: 1;
  pointer-events: none;
  animation: pop 0.09s ease-out;
}
.field b {
  position: absolute;
  top: 15%;
  color: #214816;
  font: 18px var(--pixel);
}
.banner {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  background: #d4f4accf;
  backdrop-filter: blur(3px);
  font-size: 18px;
}
.banner svg {
  width: 80px;
}
.progress {
  height: 8px;
  margin-top: 12px;
  background: #dfe3ee;
  border-radius: 10px;
  overflow: hidden;
}
.progress div {
  background: #48ac66;
  height: 100%;
}
@keyframes pop {
  from {
    transform: translateY(12px);
    opacity: 0;
  }
}
</style>
