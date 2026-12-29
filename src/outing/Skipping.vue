<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from 'vue'
import { Waves } from 'lucide-vue-next'
import Sunset from './Sunset.vue'
import Buddy from './Buddy.vue'
import { trip, recordSkips } from './trip'
import { prefs } from '../system'

const props = defineProps<{ active: boolean }>()
const stage = ref<'ready' | 'aim' | 'fly' | 'done'>('ready')
const target = ref(68)
const marker = ref(0)
const hits = ref(0)
const best = ref(false)
const stone = ref({ x: 43, y: 104 })
const splash = ref({ x: 0, age: 1 })
const moving = computed(() => stage.value === 'aim' || stage.value === 'fly')
const message = computed(() => {
  if (stage.value === 'ready') return '捡一片扁扁的小石头吧。'
  if (stage.value === 'aim') return '指针进了金色区域，就点「扔出去」！'
  if (stage.value === 'fly')
    return hits.value ? '第 ' + hits.value + ' 跳！' : '嗖——'
  return (
    (best.value ? '新纪录！' : '打了 ' + hits.value + ' 跳。') +
    (hits.value >= 5 ? ' 伙伴饼干 +1' : ' 再靠近金色中线试试。')
  )
})
let frame = 0,
  time = 0,
  elapsed = 0,
  vx = 0,
  vy = 0
const gravity = 335
// Parabolic flight between impacts. Each touch loses speed and rebound height.
function fly(dt: number) {
  const pos = stone.value
  pos.x += dt * vx
  pos.y += dt * (vy + (gravity * dt) / 2)
  vy += gravity * dt
  splash.value.age += dt
  if (pos.y < 116 || vy <= 0) return
  pos.y = 116
  hits.value++
  splash.value = { x: pos.x, age: 0 }
  vx *= 0.86
  vy *= hits.value === 1 ? -0.56 : -0.85
  if (vx < 44 || pos.x > 290) {
    stage.value = 'done'
    best.value = hits.value > trip.best
    recordSkips(hits.value)
  }
}
function tick(t: number) {
  const dt = Math.max(0, Math.min(0.05, (t - time) / 1000))
  time = t
  if (stage.value === 'aim') {
    elapsed += dt
    marker.value = 100 - Math.abs(100 - ((elapsed * 86) % 200))
  } else if (stage.value === 'fly') {
    // Small steps keep the bounce count consistent on slower displays.
    const steps = Math.ceil(dt * 180)
    for (let i = 0; i < steps && stage.value === 'fly'; i++) fly(dt / steps)
  }
  if (moving.value) frame = requestAnimationFrame(tick)
}
watch([moving, () => props.active], () => {
  cancelAnimationFrame(frame)
  if (moving.value && props.active) {
    time = performance.now()
    frame = requestAnimationFrame(tick)
  }
})
onUnmounted(() => cancelAnimationFrame(frame))
function toss() {
  if (!props.active || stage.value === 'fly') return
  if (stage.value !== 'aim') {
    if (stage.value === 'done')
      target.value = 25 + Math.floor(Math.random() * 52)
    hits.value = 0
    elapsed = marker.value = 0
    stage.value = 'aim'
    return
  }
  const error = Math.abs(marker.value - target.value)
  vx = 43 + 99 * Math.max(0, 1 - error / 23)
  vy = -48
  stone.value = { x: 43, y: 104 }
  splash.value = { x: 0, age: 1 }
  stage.value = 'fly'
  if (
    !prefs.animation ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    while (stage.value === 'fly') fly(1 / 200)
  }
}
</script>
<template>
  <div class="stones" :class="{ resting: !active }">
    <div class="evening" @click="toss">
      <Sunset class="landscape">
        <g v-if="stage === 'fly'">
          <g
            v-if="splash.age < 0.42"
            :transform="'translate(' + splash.x + ' 116)'"
            :opacity="1 - splash.age / 0.42"
          >
            <ellipse
              fill="none"
              stroke="#fff9cd"
              :rx="5 + 28 * splash.age"
              :ry="1 + 5 * splash.age"
            />
            <path
              v-for="i in [-1, 1]"
              :key="i"
              :transform="
                'scale(' +
                i +
                ' 1) translate(' +
                (3 + 24 * splash.age) +
                ' ' +
                (140 * splash.age ** 2 - 51 * splash.age) +
                ')'
              "
              fill="#fff9de"
              d="M1 -6h2v4H1Zm4 -4h2v2H5Z"
            />
          </g>
          <g :transform="'translate(' + stone.x + ' ' + stone.y + ')'">
            <ellipse fill="#252444" rx="5" ry="3" /><ellipse
              fill="#ffefdb"
              rx="4"
              ry="1.5"
              cy="-1"
            />
          </g>
        </g>
        <ellipse
          v-else-if="stage === 'done'"
          fill="none"
          stroke="#ffe0bd"
          rx="11"
          ry="2"
          :cx="stone.x"
          cy="116"
        />
      </Sunset>
      <Buddy class="skipper" :dx="2" />
      <b class="score">{{ hits }} 跳</b>
      <small>最佳 {{ trip.best }} 跳</small>
    </div>
    <div class="meter" aria-hidden="true">
      <span class="zone" :style="{ left: target + '%' }"></span>
      <i :style="{ left: marker + '%' }"></i>
    </div>
    <div class="launch">
      <div role="status">
        <b>{{ message }}</b
        ><small>越靠近金色中线，石头跳得越远。达到 5 跳得饼干。</small>
      </div>
      <button
        class="toss"
        :disabled="stage === 'fly'"
        @keydown.enter="$event.repeat && $event.preventDefault()"
        @click="toss"
      >
        <Waves :size="18" />{{
          stage === 'ready'
            ? '准备'
            : stage === 'aim'
              ? '扔出去'
              : stage === 'fly'
                ? '飞行中'
                : '再来一次'
        }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.evening {
  overflow: hidden;
  position: relative;
  cursor: pointer;
  border: 2px solid #282542;
  border-radius: 14px;
  box-shadow: 0 3px #282542;
  background: #9f739e;
}
.landscape {
  display: block;
  width: 100%;
}
.resting :deep(*) {
  animation-play-state: paused !important;
}
.skipper {
  position: absolute;
  width: 13%;
  bottom: 23%;
  left: 2%;
  filter: drop-shadow(0 3px #38284355);
}
.score,
.evening small {
  position: absolute;
  top: 5%;
  background: #272345c9;
  color: white;
  font-weight: bold;
  border: 1.5px solid #fff9d6;
  border-radius: 8px;
  line-height: 1.7;
  padding: 2px 12px;
  font-size: clamp(12px, 2.1cqw, 17px);
}
.score {
  left: 3%;
  color: #ffe28c;
}
.evening small {
  right: 3%;
}
.meter {
  height: 20px;
  position: relative;
  border: 2px solid #32304a;
  border-radius: 6px;
  margin: 26px 8px 20px;
  background:
    repeating-linear-gradient(90deg, transparent 0 4.7%, #4249764d 4.7% 5%),
    #c1c5e1;
}
.zone {
  position: absolute;
  height: 100%;
  width: 18%;
  transform: translateX(-50%);
  background: linear-gradient(to right, #ffe8a0, #f49d3b, #ffe8a0);
}
.zone:after {
  content: '';
  position: absolute;
  left: calc(50% - 1px);
  width: 3px;
  height: 100%;
  background: #a4442b;
}
.meter i {
  position: absolute;
  transform: translateX(-50%);
  width: 11px;
  height: 32px;
  top: -8px;
  background: #fff;
  border: 3px solid #332a4e;
  border-radius: 5px;
}
.launch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.launch b {
  font-size: clamp(15px, 2.4cqw, 19px);
}
.launch small {
  display: block;
  margin-top: 3px;
  color: #625164;
  font-size: 13px;
}
.toss {
  flex: none;
  padding: 11px 20px;
  background: #ffc26b;
  border: 2px solid #2f2941;
  border-radius: 10px;
  font-weight: bold;
  box-shadow: 0 3px #2f2941;
  min-width: 125px;
}
.toss:hover {
  background: #ffde79;
}
@container (max-width:550px) {
  .launch {
    flex-direction: column;
    text-align: center;
  }
  .toss {
    width: 100%;
  }
  .meter {
    margin: 22px 6px;
  }
  .launch small {
    font-size: 12px;
  }
  .score,
  .evening small {
    padding: 1px 6px;
  }
}
</style>
