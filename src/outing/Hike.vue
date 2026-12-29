<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { prefs } from '../system'
import { buddyName, finishHike, souvenirs, trip } from './trip'
import Buddy from './Buddy.vue'
import HikeArt from './HikeArt.vue'
import TrailItem from './TrailItem.vue'

const props = defineProps<{ active: boolean }>()
// Each leg is drawn and walked from the same coordinates on the 320 × 144 map.
const foot = 'M26 132L40 126 52 124 62 116'
const ridge = 'L232 54 242 57 251 53 258 46 282 42'
const routes = [
  {
    name: '松林',
    x: 93,
    y: 66,
    out: 'L50 104 41 96 49 83 69 80 79 69 93 66',
    up: 'L111 62 131 68 145 62 157 57 185 56 200 58 219 60',
    clue: '松鼠藏了三颗松果，哪颗小辫子在下面？',
    story: '松鼠给了我们一颗松果，闻起来像晒过的木头。',
  },
  {
    name: '花坡',
    x: 145,
    y: 96,
    out: 'L77 111 108 114 126 103 145 96',
    up: 'L167 89 167 78 183 71 202 70 219 60',
    clue: '风把一朵小花吹歪了，哪朵低着头？',
    story: '捡到一朵风吹落的小花，正好夹进书里。',
  },
  {
    name: '溪畔',
    x: 212,
    y: 115,
    out: 'L66 127 89 132 122 128 135 121 166 118 183 124 212 115',
    up: 'L238 111 245 101 237 94 224 91 221 79 230 70 219 60',
    clue: '这堆石头好奇怪，哪一摞把最大的放在了上面？',
    story: '浅水里躺着一颗圆溜溜的小石头，摸起来凉凉的。',
  },
]
const stage = ref<'choose' | 'walk' | 'look' | 'pack' | 'done'>('choose')
const route = ref(0)
const trail = computed(() => routes[route.value])
const leg = ref<SVGPathElement>()
const path = ref('')
const spot = ref({ x: 26, y: 132 })
const flipped = ref(0)
const missed = ref<number[]>([])
const prize = ref(0)
const first = ref(false)
const position = (p: { x: number; y: number }) => ({
  left: (p.x / 320) * 100 + '%',
  top: (p.y / 144) * 100 + '%',
})
let frame = 0,
  elapsed = 0
let arrival: 'look' | 'done'
function walk(d: string, to: 'look' | 'done') {
  elapsed = 0
  arrival = to
  path.value = d
  stage.value = 'walk'
}
watch(
  [stage, () => props.active],
  () => {
    cancelAnimationFrame(frame)
    if (!props.active || stage.value !== 'walk') return
    const line = leg.value!
    const length = line.getTotalLength()
    const instant =
      !prefs.animation || matchMedia('(prefers-reduced-motion: reduce)').matches
    let last = performance.now()
    function step(now: number) {
      elapsed += Math.max(0, now - last)
      last = now
      const distance = instant ? length : Math.min(length, elapsed / 10)
      const p = line.getPointAtLength(distance)
      spot.value = { x: p.x, y: p.y }
      if (distance < length) {
        frame = requestAnimationFrame(step)
        return
      }
      stage.value = arrival
      if (arrival === 'done') {
        first.value = trip.finds[prize.value] === 0
        finishHike(prize.value)
      }
    }
    frame = requestAnimationFrame(step)
  },
  { flush: 'post' },
)
onUnmounted(() => cancelAnimationFrame(frame))
function start(i: number) {
  route.value = i
  flipped.value = Math.floor(Math.random() * 3)
  missed.value = []
  walk(foot + trail.value.out, 'look')
}
function check(i: number) {
  if (i === flipped.value) stage.value = 'pack'
  else missed.value.push(i)
}
function climb(i: number) {
  prize.value = i
  const { x, y, up } = trail.value
  walk('M' + x + ' ' + y + up + ridge, 'done')
}
function reset() {
  spot.value = { x: 26, y: 132 }
  path.value = ''
  stage.value = 'choose'
}
</script>
<template>
  <div class="hike" :class="{ paused: !active }">
    <div class="map">
      <HikeArt :dawn="stage === 'done'">
        <g fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path
            v-for="(r, i) in routes"
            :key="i"
            :d="foot + r.out + r.up + ridge"
            stroke="#ad733c"
            stroke-width="7"
          />
          <path
            v-for="(r, i) in routes"
            :key="i"
            :d="foot + r.out + r.up + ridge"
            stroke="#ffdb8d"
            stroke-width="5"
          />
          <path
            ref="leg"
            :d="path"
            stroke="#c58249"
            stroke-dasharray="2 5"
            stroke-width="1.5"
          />
        </g>
      </HikeArt>
      <div
        class="traveller"
        :style="position(spot)"
        :class="{ walking: stage === 'walk' }"
      >
        <Buddy />
      </div>
      <template v-if="stage === 'choose'">
        <button
          v-for="(r, i) in routes"
          :key="r.name"
          class="pin"
          :style="position(r)"
          :aria-label="'走' + r.name + '小路'"
          @click="start(i)"
        >
          <TrailItem :index="i" />
        </button>
      </template>
    </div>
    <div class="story" aria-live="polite">
      <template v-if="stage === 'choose'">
        <div>
          <b>和{{ buddyName }}去看日出</b
          ><span>上山有三条路，今天走哪条？</span>
        </div>
        <div class="choices">
          <button v-for="(r, i) in routes" :key="r.name" @click="start(i)">
            <TrailItem :index="i" />{{ r.name }}
          </button>
        </div>
      </template>
      <template v-else-if="stage === 'walk'">
        <b>{{
          arrival === 'look'
            ? '出发，去' + trail.name + '！'
            : '快到山顶了，跟上脚印！'
        }}</b>
      </template>
      <template v-else-if="stage === 'look'">
        <div>
          <b>{{
            missed.length
              ? '再瞧瞧，找那个倒着的。'
              : trail.name + ' · 考考眼力'
          }}</b><span>{{ trail.clue }}</span>
        </div>
        <div class="choices">
          <button
            v-for="i in [0, 1, 2]"
            :key="i"
            :disabled="missed.includes(i)"
            :aria-label="
              souvenirs[route].name + (i === flipped ? '倒着' : '正着')
            "
            @click="check(i)"
          >
            <TrailItem :index="route" :class="{ flipped: i === flipped }" />
          </button>
        </div>
      </template>
      <template v-else-if="stage === 'pack'">
        <div>
          <b>找对啦！想带什么回家？</b><span>{{ trail.story }}</span>
        </div>
        <div class="choices">
          <button @click="climb(route)">
            <TrailItem :index="route" />带{{ souvenirs[route].name }}登顶
          </button>
          <button @click="climb(3)"><TrailItem :index="3" />拍日出</button>
        </div>
      </template>
      <template v-else>
        <div>
          <b
            >登顶啦！{{ first ? '图鉴新收录' : '又带回了' }}「{{
              souvenirs[prize].name
            }}」</b
          >
          <span>和{{ buddyName }}一起看太阳升起。亲密度 +2 · 饼干 +1</span>
        </div>
        <button @click="reset"><TrailItem :index="prize" />再爬一次</button>
      </template>
    </div>
  </div>
</template>
<style scoped>
.map {
  position: relative;
  border: 2px solid #293447;
  box-shadow: 0 3px #293447;
  border-radius: 14px;
  overflow: hidden;
}
.traveller,
.pin {
  position: absolute;
  transform: translate(-50%, -92%);
  width: clamp(34px, 7cqw, 63px);
}
.traveller {
  pointer-events: none;
}
.traveller::before {
  content: '';
  position: absolute;
  inset: 86% 2% -2%;
  background: #4d37247d;
  border-radius: 50%;
}
.walking .buddy {
  animation: hop 0.26s ease-in-out infinite alternate;
}
@keyframes hop {
  to {
    transform: translateY(-13%) rotate(-5deg);
  }
}
.paused :deep(*) {
  animation-play-state: paused !important;
}
.pin {
  width: clamp(35px, 5.6cqw, 50px);
  aspect-ratio: 1;
  border: 2px solid #293447;
  border-radius: 50%;
  background: #fff9db;
  box-shadow: 0 3px #293447;
}
.pin:after {
  content: '';
  position: absolute;
  bottom: -10px;
  border: 5px solid transparent;
  border-bottom: 0;
  border-top: 7px solid #293447;
}
.pin svg {
  width: 75%;
}
.story,
.choices {
  display: flex;
  align-items: center;
  gap: 12px;
}
.story {
  justify-content: space-between;
  margin-top: 16px;
  min-height: 62px;
}
.story b,
.story span {
  display: block;
  overflow-wrap: anywhere;
}
.story b {
  font-size: 16px;
}
.story span {
  margin-top: 4px;
  font-size: 14px;
  color: #4b5e55;
}
.choices {
  flex: none;
}
.story button {
  flex: none;
  gap: 5px;
  min-width: 64px;
  padding: 6px 12px;
  min-height: 48px;
  border: 2px solid #293447;
  border-radius: 10px;
  box-shadow: 0 3px #293447;
  background: #fffdf6;
  font-weight: bold;
}
.story svg {
  width: 30px;
}
.flipped {
  transform: rotate(180deg);
}
.hike button:not(:disabled):hover {
  background: #ffe5a0;
}
.story button:active {
  transform: translateY(2px);
  box-shadow: 0 1px #293447;
}
@container (max-width:660px) {
  .story {
    flex-direction: column;
    text-align: center;
    gap: 14px;
  }
  .choices {
    gap: 7px;
  }
  .story button {
    padding: 5px 8px;
    gap: 3px;
    font-size: 14px;
  }
  .story svg {
    width: 26px;
  }
}
</style>
