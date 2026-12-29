<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { prefs } from '../system'
import { badges, buddyName, campFind, trip } from './trip'
import Buddy from './Buddy.vue'
import CampArt from './CampArt.vue'
import CampBadge from './CampBadge.vue'

const props = defineProps<{ active: boolean }>()
const skies = [
  [
    [34, 20],
    [80, 44],
    [122, 18],
    [166, 44],
    [211, 20],
  ],
  [
    [219, 42],
    [180, 18],
    [132, 43],
    [85, 20],
    [38, 43],
  ],
  [
    [42, 19],
    [88, 46],
    [177, 42],
    [218, 19],
    [133, 18],
  ],
]
const lights = [
  [31, 92],
  [78, 57],
  [102, 111],
  [158, 79],
  [190, 120],
  [225, 81],
  [273, 104],
  [290, 54],
]
const mode = ref(0)
const round = ref(0)
const points = computed(() =>
  mode.value === 1
    ? skies[round.value % skies.length]
    : lights.filter((_, i) => (i + round.value) % 3 !== 0).slice(0, 5),
)
const found = ref<number[]>([])
const toasted = ref(0)
const heat = ref(0)
const cooking = ref(false)
const done = ref(false)
const feedback = ref('')
const hidden = ref(document.hidden)
const inactive = computed(() => !props.active || hidden.value)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(motion.matches)
const still = computed(() => !prefs.animation || reduced.value)
const golden = computed(() => heat.value >= 55 && heat.value <= 85)
watch(golden, (ready) => {
  if (ready && cooking.value) feedback.value = ''
})
const title = computed(() => {
  if (done.value)
    return '收获「' + badges[mode.value] + '」 · 饼干 +1 · 亲密度 +2'
  if (mode.value === 1) return '按 1 到 5 的顺序，把夜空里的星星连起来。'
  if (mode.value === 2) return '点亮五只萤火虫，借一点光给小灯。'
  if (!cooking.value) return '和' + buddyName.value + '围着篝火烤棉花糖'
  return (
    '火候 ' +
    heat.value +
    '% · ' +
    (golden.value ? '就是现在！' : '等到 55%～85% 的金色区间')
  )
})
function visibility() {
  hidden.value = document.hidden
}
function motionChange() {
  reduced.value = motion.matches
}
onMounted(() => {
  document.addEventListener('visibilitychange', visibility)
  motion.addEventListener('change', motionChange)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', visibility)
  motion.removeEventListener('change', motionChange)
})

// Heat slowly rises and falls. Missing a turn never burns the marshmallow.
let direction = 1
watch([cooking, inactive, still], (_, __, cleanup) => {
  if (!cooking.value || inactive.value) return
  const increment = still.value ? 10 : 2
  const timer = window.setInterval(() => {
    heat.value = Math.min(100, Math.max(0, heat.value + increment * direction))
    if (heat.value === 100 || heat.value === 0) direction = -direction
  }, increment * 35)
  cleanup(() => clearInterval(timer))
})
function reset(i: number) {
  round.value++
  mode.value = i
  done.value = false
  cooking.value = false
  toasted.value = heat.value = 0
  direction = 1
  found.value = []
  feedback.value = ''
}
function finish() {
  if (done.value) return
  done.value = true
  cooking.value = false
  campFind(mode.value)
  feedback.value = [
    '两面金黄，掰开还有细细的糖丝！',
    '连起来了！今晚的星空收进图鉴啦。',
    '灯亮了，小小的光一路送我们回帐篷。',
  ][mode.value]
}
function roast() {
  if (inactive.value || done.value) return
  if (!cooking.value) {
    cooking.value = true
    return
  }
  if (!golden.value) {
    feedback.value =
      heat.value < 55
        ? '还差一点点，再烤一会儿。'
        : '先离火远一点，等火候回到金色区间。'
    return
  }
  toasted.value++
  if (toasted.value === 2) return finish()
  feedback.value = '一面烤好了！另一面也烤到金黄再拿起。'
  heat.value = 0
  direction = 1
}
function collect(i: number) {
  if (inactive.value || done.value || found.value.includes(i)) return
  if (mode.value === 1 && i !== found.value.length) {
    feedback.value = '慢慢来，下一颗是 ' + (found.value.length + 1) + ' 号星。'
    return
  }
  found.value.push(i)
  feedback.value = ''
  if (found.value.length === 5) finish()
}
</script>
<template>
  <div class="camp" :class="{ inactive, still }">
    <div class="night">
      <CampArt
        :roast="mode === 0"
        :toasted="toasted"
        :light="mode === 2 ? found.length : 0"
      />
      <Buddy class="friend" />
      <svg
        v-if="mode === 1"
        class="joined"
        viewBox="0 0 320 140"
        aria-hidden="true"
      >
        <polyline
          :points="found.map((i) => points[i].join(',')).join(' ')"
          fill="none"
          stroke="#ffe697"
          stroke-width="1.5"
        />
      </svg>
      <template v-if="mode">
        <button
          v-for="([x, y], i) in points"
          :key="i"
          :class="[mode === 1 ? 'star' : 'fly', { lit: found.includes(i) }]"
          :style="{ left: (x / 320) * 100 + '%', top: (y / 140) * 100 + '%' }"
          :aria-label="(mode === 1 ? '星星' : '萤火虫') + (i + 1)"
          :disabled="found.includes(i)"
          @click="collect(i)"
        >
          <span v-if="mode === 1">{{ i + 1 }}</span>
          <svg
            v-else
            viewBox="0 0 18 16"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <path
              fill="#defff5"
              d="M1 1h5v2h2v4H4V5H2V3H1Zm16 0h-5v2h-2v4h4V5h2V3h1Z"
            />
            <path fill="#d2ff54" d="M6 6h6v2h2v5h-2v2H6v-2H4V8h2Z" />
            <path fill="#fffdeb" d="M7 8h4v4H7Z" />
          </svg>
        </button>
      </template>
    </div>
    <div class="activities">
      <button
        v-for="(label, i) in ['烤棉花糖', '连星星', '萤火灯']"
        :key="label"
        :aria-pressed="mode === i"
        @click="mode !== i && reset(i)"
      >
        <CampBadge :index="i" />{{ label
        }}<small v-if="trip.badges[i]">×{{ trip.badges[i] }}</small>
      </button>
    </div>
    <div class="play">
      <div>
        <b>{{ title }}</b>
        <div v-if="cooking" class="gauge" aria-hidden="true">
          <i :style="{ left: heat + '%' }" />
        </div>
        <div role="status">
          {{
            feedback ||
            (!mode && !cooking ? '火候到了金色区间，先翻面，再拿起。' : '')
          }}
        </div>
      </div>
      <button v-if="done" class="action" @click="reset(mode)">再玩一次</button>
      <button
        v-else-if="mode === 0"
        class="action"
        :class="{ golden: cooking && golden }"
        @click="roast"
      >
        {{ !cooking ? '开始烤' : toasted ? '拿起' : '翻面' }}
      </button>
      <b v-else>{{ found.length }} / 5</b>
    </div>
  </div>
</template>
<style scoped>
.night {
  position: relative;
  overflow: hidden;
  border: 2px solid #263549;
  border-radius: 14px;
  box-shadow: 0 3px #263549;
}
.night .friend {
  width: clamp(35px, 8cqw, 76px);
  position: absolute;
  bottom: 14%;
  left: 43%;
  transform: translateX(-50%);
  filter: drop-shadow(2px 2px 1px #ffae5366);
}
.joined {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.fly,
.star {
  position: absolute;
  transform: translate(-50%, -50%);
  width: clamp(38px, 6cqw, 56px);
  height: clamp(38px, 6cqw, 56px);
  border-radius: 50%;
}
.star span {
  display: grid;
  place-items: center;
  font-size: clamp(13px, 2.1cqw, 17px);
  width: 70%;
  height: 70%;
  color: #fff9cb;
  font-weight: bold;
  border-radius: 50%;
  background: #243473;
  border: 2px solid #fffbd5;
  box-shadow: 0 0 12px #fff897;
}
.star.lit {
  opacity: 1;
}
.star.lit span,
.star:hover span {
  color: #553b21;
  background: #ffea8c;
}
.fly svg {
  width: 52%;
  filter: drop-shadow(0 0 6px #b4ff53);
  animation: float 2s alternate infinite ease-in-out;
}
.fly:nth-child(odd) svg {
  animation-delay: -1.3s;
}
.fly.lit {
  opacity: 0;
}
.fly:hover {
  background: #edff8533;
}
@keyframes float {
  to {
    transform: translateY(-5px);
  }
}
.inactive :deep(*) {
  animation-play-state: paused !important;
}
.still :deep(*) {
  animation: none !important;
}
.activities {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
  margin: 16px 0 12px;
}
.activities button,
.action {
  background: white;
  border: 2px solid #c9c4a8;
  border-radius: 10px;
  min-height: 46px;
  padding: 4px;
  font-size: 14px;
  font-weight: bold;
}
.activities button[aria-pressed='true'] {
  background: #e4dcff;
  border-color: #554784;
}
.activities svg {
  width: 30px;
}
.activities small {
  font-size: 12px;
}
.play {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.play > div {
  flex: 1;
}
.play [role='status'] {
  font-size: 13px;
  color: #46586a;
}
.action {
  width: clamp(92px, 23cqw, 170px);
  background: #ffdf89;
  border-color: #492e23;
  box-shadow: 0 3px #492e23;
}
.action.golden {
  background: #ffb84e;
}
.action:active {
  transform: translateY(2px);
  box-shadow: 0 1px #492e23;
}
.gauge {
  position: relative;
  height: 14px;
  margin: 9px 5px;
  background: linear-gradient(
    to right,
    #b5d7ed 55%,
    #ffc439 55% 85%,
    #f17f5c 85%
  );
  border: 2px solid #263549;
  border-radius: 8px;
}
.gauge i {
  position: absolute;
  top: -6px;
  background: #263549;
  box-shadow: 0 0 0 2px #fff;
  border-radius: 4px;
  height: 22px;
  width: 6px;
  transform: translateX(-50%);
}
@container (max-width:570px) {
  .activities {
    gap: 6px;
  }
  .activities button {
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
  }
  .activities small {
    display: none;
  }
  .play {
    font-size: 14px;
  }
}
</style>
