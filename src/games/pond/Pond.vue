<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { prefs } from '../../system'
import Water from './Water.vue'
import Frog from './Frog.vue'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ win: [score: number] }>()
type Stage = 'ready' | 'charging' | 'jump' | 'splash' | 'land' | 'win'
const stage = ref<Stage>('ready')
const score = ref(0)
const steps = ref(0)
const power = ref(0)
const target = ref(54)
const radius = ref(15)
const message = ref('跳过 5 片荷叶，去找小蜻蜓。')
const present = ref(true)
const playing = computed(() => props.active && present.value)
const t = ref(0)
const center = 56
const scale = 1.95
const reach = computed(() => 44 + power.value * scale)
const gap = computed(() => 44 + target.value * scale)
const delta = computed(() => power.value - target.value)
const hit = computed(() => Math.abs(delta.value) <= radius.value)
const shift = computed(() => {
  if (stage.value !== 'land') return 0
  const u = Math.max(0, (t.value - 0.32) / 0.68)
  return gap.value * u * u * (3 - 2 * u)
})
const airborne = computed(() => stage.value === 'jump')
const distance = computed(() =>
  stage.value === 'land' || stage.value === 'win'
    ? reach.value +
      (stage.value === 'land' ? t.value : 1) * (gap.value - reach.value)
    : airborne.value
      ? reach.value * t.value
      : 0,
)
const arc = (u: number) => 4 * (28 + reach.value * 0.13) * u * (1 - u)
const x = computed(() => center + distance.value - shift.value)
const y = computed(() => (airborne.value ? 113 - arc(t.value) : 113))
const button = computed(() =>
  !playing.value
    ? '已暂停'
    : stage.value === 'charging'
      ? '松开起跳'
      : stage.value === 'ready'
        ? '按住蓄力'
        : '跳跃中…',
)
const reduced = () =>
  !prefs.animation || matchMedia('(prefers-reduced-motion: reduce)').matches
let frame = 0,
  last = 0,
  held = 0,
  control: string | number | undefined

function chooseTarget() {
  const choices = [35, 43, 51, 59, 68, 76, 85].filter(
    (n) => Math.abs(n - target.value) >= 14 && n + radius.value <= 100,
  )
  target.value = choices[Math.floor(Math.random() * choices.length)]
}
function ready() {
  stage.value = 'ready'
  t.value = power.value = 0
}
function restart() {
  if (!playing.value) return
  steps.value = score.value = 0
  radius.value = 15
  chooseTarget()
  message.value = '跳过 5 片荷叶，去找小蜻蜓。'
  ready()
}
function impact() {
  t.value = 0
  if (!hit.value) {
    stage.value = 'splash'
    message.value =
      delta.value < 0 ? '扑通！再多蓄一点力。' : '扑通！下次早点松开。'
    return
  }
  const perfect = Math.abs(delta.value) <= 3
  score.value += perfect ? 150 : 100
  steps.value++
  if (steps.value === 5) {
    stage.value = 'win'
    message.value = '到岸啦！一共拿到 ' + score.value + ' 分。'
    emit('win', score.value)
    return
  }
  message.value = perfect ? '正中叶心！+150 分' : '稳稳落地！+100 分'
  stage.value = 'land'
}
function resetLanding() {
  if (stage.value === 'land') {
    radius.value = 15 - steps.value
    chooseTarget()
  }
  ready()
}
function tick(now: number) {
  if (!playing.value) return
  const dt = Math.max(0, Math.min(50, now - last))
  last = now
  if (stage.value === 'charging') {
    held += dt
    power.value = 100 - Math.abs(100 - ((held / 14) % 200))
  } else if (airborne.value) {
    t.value = Math.min(1, t.value + dt / (340 + reach.value * 0.95))
    if (t.value === 1) impact()
  } else if (stage.value === 'land' || stage.value === 'splash') {
    t.value = Math.min(1, t.value + dt / (stage.value === 'land' ? 570 : 430))
    if (t.value === 1) resetLanding()
  }
  run()
}
function run() {
  cancelAnimationFrame(frame)
  if (!playing.value || stage.value === 'ready' || stage.value === 'win') return
  frame = requestAnimationFrame(tick)
}
function hold(id: string | number) {
  if (!playing.value || stage.value !== 'ready') return
  control = id
  held = power.value = 0
  last = performance.now()
  stage.value = 'charging'
  run()
}
function release(id: string | number) {
  if (stage.value !== 'charging' || control !== id || !playing.value) return
  control = undefined
  stage.value = 'jump'
  t.value = 0
  last = performance.now()
  if (reduced()) {
    impact()
    if (steps.value < 5) resetLanding()
  }
  run()
}
function cancel(id = control) {
  if (stage.value !== 'charging' || control !== id) return
  control = undefined
  ready()
  run()
}
function down(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0 || stage.value !== 'ready') return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  hold(e.pointerId)
}
function key(e: KeyboardEvent) {
  if (!playing.value || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.code === 'Escape') return cancel()
  if (!['Space', 'Enter'].includes(e.code)) return
  if (
    e.target instanceof Element &&
    e.target.closest('button,input,textarea,select,a,[contenteditable]') &&
    !e.target.closest('.pond-jump')
  )
    return
  if (
    e.code === 'Enter' &&
    !(e.target instanceof Element && e.target.closest('.pond-jump'))
  )
    return
  e.preventDefault()
  if (e.repeat) return
  if (stage.value === 'win') restart()
  else hold(e.code)
}
function up(e: KeyboardEvent) {
  if (control === e.code) {
    e.preventDefault()
    release(e.code)
  }
}
function visibility() {
  present.value = !document.hidden && document.hasFocus()
}
function blur() {
  present.value = false
}
watch(
  playing,
  (active) => {
    if (!active) cancel()
    last = performance.now()
    run()
  },
  { flush: 'sync' },
)
onMounted(() => {
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  window.addEventListener('focus', visibility)
  document.addEventListener('visibilitychange', visibility)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', key)
  window.removeEventListener('keyup', up)
  window.removeEventListener('blur', blur)
  window.removeEventListener('focus', visibility)
  document.removeEventListener('visibilitychange', visibility)
})
</script>
<template>
  <div class="pond-game">
    <header>
      <b>荷叶 {{ steps }} / 5</b>
      <span class="steps"
        ><i v-for="i in 5" :key="i" :class="{ reached: i <= steps }"></i
      ></span>
      <strong>{{ score }} 分</strong>
    </header>
    <svg
      class="pond"
      viewBox="0 0 320 146"
      shape-rendering="crispEdges"
      aria-label="小青蛙跳荷叶"
      role="img"
    >
      <Water :won="stage === 'win'" :moving="playing && prefs.animation" />
      <g :transform="'translate(' + (center - shift) + ' 113)'">
        <g
          v-for="(at, i) of [0, gap]"
          :key="i"
          :transform="
            'translate(' +
            at +
            ' 0) scale(' +
            (i ? (radius * scale) / 34 : 1) +
            ' 1)'
          "
        >
          <path fill="#206375" d="M-34-2h10v-4h48v4h10V9h-8v4h-50v-3h-10Z" />
          <path fill="#36854a" d="M-34-3h7v-4h54v4h7v8h-7v4h-49V6h-12Z" />
          <path
            fill="#89d54f"
            d="M-34-3h6v-4h9v-3h36v2h9v3h8v6H6l15 5h-43V3h-12Z"
          />
          <path fill="#daef73" d="M-31-3h5v-3h10v-2h29v2H-9v2h-12v2h-10Z" />
          <path fill="#56af40" d="M-19 0h12v-2h7v2h-6v2h-13Zm29-5h10v2H10Z" />
        </g>
      </g>
      <g
        v-if="stage === 'ready' || stage === 'charging'"
        :transform="'translate(' + (center + gap) + ' 89)'"
      >
        <path fill="#573447" d="M-9-6H9V0H6v3H3v3h-6V3h-3V0h-3Z" />
        <path fill="#ffdf4f" d="M-7-4H7v2H4v3H1v3h-2V1h-3v-3h-3Z" />
      </g>
      <g
        v-if="stage === 'charging'"
        :fill="hit ? '#fff160' : '#fff'"
        stroke="#233d4b"
        stroke-width=".7"
      >
        <circle
          v-for="i in 9"
          :key="i"
          :cx="center + (reach * i) / 9"
          :cy="113 - arc(i / 9)"
          :r="i === 9 ? 3 : 1.6"
        />
      </g>
      <Frog
        v-if="stage !== 'splash'"
        :x="x"
        :y="y"
        :charge="stage === 'charging' ? power : 0"
        :jump="airborne"
        :happy="stage === 'win' || stage === 'land'"
      />
      <g
        v-else
        :transform="'translate(' + (center + reach) + ' 114)'"
        :opacity="1 - t"
      >
        <ellipse
          :rx="9 + 22 * t"
          :ry="3 + 6 * t"
          fill="none"
          stroke="#f1fff0"
          stroke-width="2"
        />
        <path
          v-for="n of [-1, 1]"
          :key="n"
          :transform="
            'translate(' + n * (10 + t * 16) + ' ' + -96 * t * (1 - t) + ')'
          "
          fill="#fffce1"
          d="M-3-7h4v7h-4Zm6 4h3v3H3Z"
        />
      </g>
    </svg>
    <div v-if="stage !== 'win'" class="meter" aria-hidden="true">
      <span
        class="zone"
        :style="{ left: target - radius + '%', width: radius * 2 + '%' }"
      ></span>
      <span class="sweet" :style="{ left: target - 3 + '%' }"></span>
      <i class="needle" :style="{ left: power + '%' }"></i>
    </div>
    <footer>
      <div>
        <b role="status">{{ message }}</b>
        <small v-if="stage !== 'win'"
          >按住按钮或空格，指针进绿区松开。金色加分！</small
        >
      </div>
      <button v-if="stage === 'win'" class="again" @click="restart">
        再玩一局
      </button>
      <button
        v-else
        class="pond-jump"
        :aria-pressed="stage === 'charging'"
        :disabled="!playing"
        @pointerdown="down"
        @pointerup="release($event.pointerId)"
        @pointercancel="cancel($event.pointerId)"
        @lostpointercapture="cancel($event.pointerId)"
        @contextmenu.prevent
      >
        {{ button }}
      </button>
    </footer>
  </div>
</template>
<style scoped>
.pond-game {
  width: min(100%, 784px);
  margin: auto;
  color: #1f3c46;
  container-type: inline-size;
}
header,
footer,
.steps {
  display: flex;
  align-items: center;
  gap: 12px;
}
header {
  margin-bottom: 10px;
  font-size: 16px;
}
header strong {
  margin-left: auto;
  color: #255a50;
}
.steps {
  gap: 4px;
}
.steps i {
  width: 20px;
  height: 12px;
  border-radius: 4px;
  border: 2px solid #33586a;
  background: #e0e9ed;
}
.steps i.reached {
  background: #a9e85f;
}
.pond {
  width: 100%;
  display: block;
  border-radius: 14px;
  border: 3px solid #243b4c;
  box-shadow: 0 3px #243b4c;
}
.meter {
  position: relative;
  margin: 20px 10px 0;
  height: 22px;
  border: 2px solid #304a5a;
  background:
    repeating-linear-gradient(90deg, transparent 0 4.65%, #8cabc560 4.65% 5%),
    #c6def2;
  border-radius: 7px;
}
.meter > * {
  position: absolute;
  inset-block: 0;
}
.zone {
  background: #70d978;
  border-inline: 2px solid #356555;
}
.sweet {
  background: #ffcf42;
  border-inline: 1px solid #ad7125;
  width: 6%;
}
.needle {
  position: absolute;
  top: -7px;
  bottom: -7px;
  width: 10px;
  border: 2px solid #322d42;
  background: #fffbee;
  border-radius: 4px;
  transform: translateX(-50%);
  box-shadow: 0 2px #322d42;
}
footer {
  margin-top: 17px;
  justify-content: space-between;
}
footer b,
footer small {
  display: block;
}
footer small {
  margin-top: 4px;
  color: #465b77;
}
button {
  font-weight: bold;
  font-size: 17px;
  background: #ffdc76;
  min-height: 54px;
  width: 30%;
  border: 2px solid #293744;
  border-radius: 12px;
  box-shadow: 0 3px #293744;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
}
button[aria-pressed='true'] {
  background: #aff095;
  box-shadow: none;
  transform: translateY(3px);
}
@container (max-width:550px) {
  footer {
    flex-direction: column;
    text-align: center;
    gap: 10px;
  }
  header {
    font-size: 14px;
    gap: 7px;
  }
  .steps i {
    width: 15px;
  }
  button {
    width: 100%;
    min-height: 60px;
  }
}
</style>
