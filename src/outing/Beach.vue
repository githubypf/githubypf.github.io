<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { PawPrint, Waves } from 'lucide-vue-next'
import { prefs } from '../system'
import Buddy from './Buddy.vue'
import BeachArt from './BeachArt.vue'
import ShellArt from './ShellArt.vue'
import { trip, shells, beachFind } from './trip'

const props = defineProps<{ active: boolean }>()
const treasures = 3
const tide = ref(1)
const spots = ref(scatter())
const hint = ref(-1)
const found = computed(() => spots.value.filter((p) => p.dug && p.item >= 0))
const full = computed(() => found.value.length === treasures)
const note = ref('潮水退啦，点沙堆挖宝吧！')
const washing = ref(false)
const wave = ref(0)
let frame = 0

function shuffle(values: number[]) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}
function scatter() {
  // Give unseen species priority, then mix in little tide pools.
  const prizes = shuffle(shells.map((_, i) => i)).sort(
    (a, b) => Number(!!trip.shells[a]) - Number(!!trip.shells[b]),
  )
  return shuffle([...prizes.slice(0, treasures), -1, -2, -3]).map((item) => ({
    item,
    dug: false,
  }))
}
function dig(n: number) {
  const spot = spots.value[n]
  if (!props.active || washing.value || spot.dug || full.value) return
  spot.dug = true
  if (hint.value === n) hint.value = -1
  if (spot.item < 0) {
    note.value = [
      '咕嘟咕嘟，冒出一串泡泡！',
      '小虾跳回海里了！',
      '挖到了一汪小水塘。',
    ][-spot.item - 1]
    return
  }
  const first = !trip.shells[spot.item]
  beachFind(spot.item)
  note.value = (first ? '新发现！' : '捡到') + shells[spot.item] + ' · 饼干 +1'
}
function help() {
  if (!props.active || washing.value) return
  if (full.value) {
    if (
      !prefs.animation ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      nextTide()
    else washing.value = true
  } else if (hint.value >= 0) dig(hint.value)
  else {
    hint.value = spots.value.findIndex((p) => !p.dug && p.item >= 0)
    note.value = '小伙伴指了指闪光的沙堆。'
  }
}
function nextTide() {
  spots.value = scatter()
  tide.value++
  hint.value = -1
  note.value = '浪花送来了新的宝贝！'
}
// No deadline. A new tide only rolls in when the player asks for it.
let elapsed = 0
watch([washing, () => props.active], () => {
  cancelAnimationFrame(frame)
  if (!washing.value || !props.active) return
  let last = performance.now()
  function roll(t: number) {
    elapsed += Math.max(0, Math.min(t - last, 70))
    last = t
    const phase = Math.min(1, elapsed / 1450)
    wave.value = 58 * Math.sin(Math.PI * phase)
    if (phase >= 0.5 && full.value) nextTide()
    if (phase < 1) frame = requestAnimationFrame(roll)
    else {
      elapsed = wave.value = 0
      washing.value = false
    }
  }
  frame = requestAnimationFrame(roll)
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>
<template>
  <div class="beach" :class="{ still: !prefs.animation, resting: !active }">
    <div class="bay" :style="{ '--wave': wave + '%' }">
      <BeachArt />
      <span class="tide"><Waves :size="16" />第 {{ tide }} 潮</span>
      <Buddy class="crabber" :dx="2" :dy="1" :key="found.length" />
      <div class="patch" :class="{ covered: washing }">
        <button
          v-for="(p, i) in spots"
          :key="i"
          class="mound"
          :class="{ marked: i === hint, dug: p.dug }"
          :disabled="p.dug || full || washing"
          :aria-label="
            p.dug
              ? shells[p.item] || '潮池'
              : '挖开第' + (i + 1) + '个沙堆' + (i === hint ? '，有宝贝' : '')
          "
          @click="dig(i)"
        >
          <svg
            v-if="!p.dug"
            viewBox="0 0 42 25"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <path
              fill="#d09450"
              d="M1 17h4v-3h4v-4h5V7h13v3h6v4h4v3h4v4H30v2H11v-2H1Z"
            />
            <path fill="#925328" d="M5 18h3v-4h3v-4h4V7h12v3h4v3h3v3h3v4H5Z" />
            <path fill="#eca24b" d="M7 18h3v-4h3v-3h4V9h9v2h4v3h2v3h3v1Z" />
            <path
              fill="#fff0a5"
              d="M7 17h3v-4h3v-2h3V9h9v2h-6v2h-4v3h-4v2H7Z"
            />
            <path
              fill="#bb7332"
              d="M17 16h4v1h-4Zm9-3h2v2h-2ZM2 12h3v2H2Zm32 10h3v1h-3Z"
            />
            <path fill="#613919" d="M18 10h6v3h-6Z" />
            <path
              class="twinkle"
              fill="#ffffec"
              d="M32 1h2v4h3v2h-3v3h-2V7h-3V5h3Z"
            />
          </svg>
          <template v-else>
            <svg
              class="hole"
              viewBox="0 0 42 18"
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              <path fill="#cc8846" d="M1 6h4V4h6V2h19v2h7v2h4v7h-5v2H8v-2H1Z" />
              <path
                fill="#87502f"
                d="M3 8h4V6h5V4h17v2h6v2h4v3h-6v2H10v-2H3Z"
              />
              <g v-if="p.item < 0">
                <path
                  fill="#55cedb"
                  d="M4 10h3V8h6V6h16v2h6v2h3v1h-5v2H10v-2H4Z"
                />
                <path fill="white" d="M9 10h6v1H9Zm11-2h3v1h-3Zm6 2h3v1h-3Z" />
              </g>
            </svg>
            <ShellArt v-if="p.item >= 0" :index="p.item" class="find" />
          </template>
        </button>
      </div>
    </div>
    <div class="report">
      <div class="basket">
        <b>小桶 {{ found.length }} / {{ treasures }}</b>
        <span v-for="n in treasures" :key="n">
          <ShellArt v-if="found[n - 1]" :index="found[n - 1].item" />
        </span>
      </div>
      <div role="status">
        <b>{{ washing ? '哗啦，海浪来了！' : note }}</b>
        <small>{{
          full
            ? '小桶满啦，下一潮还会有什么？'
            : '每潮藏了三件宝贝，挖到就会收入图鉴。'
        }}</small>
      </div>
      <button class="assist" :disabled="washing" @click="help">
        <Waves v-if="washing || full" :size="17" /><PawPrint
          v-else
          :size="17"
        />
        {{
          washing
            ? '涨潮中'
            : full
              ? '下一潮'
              : hint >= 0
                ? '挖这里'
                : '伙伴带路'
        }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.beach {
  user-select: none;
  touch-action: manipulation;
}
.bay {
  width: 100%;
  position: relative;
  overflow: hidden;
  border: 2px solid #263549;
  border-radius: 14px;
  box-shadow: 0 3px #263549;
  background: linear-gradient(#efb15f 45%, #ffdc96 62%, #ffe8ab);
  aspect-ratio: 320/149;
  min-height: 264px;
}
.tide {
  position: absolute;
  inset: 4% auto auto 2.5%;
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 15px;
  background: #fff9de;
  color: #2e4661;
  border: 2px solid;
  padding: 4px 11px;
  font-size: 13px;
  font-weight: bold;
}
.bay .crabber {
  position: absolute;
  bottom: 15%;
  left: 10%;
  width: 11%;
  z-index: 3;
  animation: happy 0.5s ease-in-out;
}
.patch {
  position: absolute;
  inset: 53% 2% 2% 23%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: 1fr 1fr;
}
.mound {
  position: relative;
  min-width: 0;
}
.mound:nth-child(n + 4) {
  transform: translateX(-11%);
}
.mound svg {
  width: clamp(54px, 13cqw, 120px);
  max-width: 95%;
  max-height: 100%;
}
.mound:hover:not(:disabled) > svg {
  transform: translateY(-3px);
}
.mound:disabled {
  opacity: 0.55;
}
.mound.dug {
  opacity: 1;
}
.mound .hole {
  position: absolute;
  bottom: 6%;
}
.mound .find {
  position: absolute;
  bottom: 17%;
  width: clamp(40px, 8cqw, 68px);
  filter: drop-shadow(0 3px 1px #5b2a1c50);
  animation: pop 0.4s ease-out;
}
.marked:before {
  content: '';
  position: absolute;
  width: 74%;
  height: 90%;
  border-radius: 50%;
  box-shadow: 0 0 0 3px #f49327;
  background: #fffcaa;
}
.marked svg {
  position: relative;
}
.marked .twinkle {
  fill: #fff;
  stroke: #e27813;
}
.covered {
  opacity: 0.65;
}
.twinkle {
  animation: glisten 1.8s linear infinite;
}
.report {
  margin-top: 19px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: clamp(12px, 2.6cqw, 22px);
}
.basket {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}
.basket span {
  display: grid;
  place-items: center;
  width: clamp(29px, 4.7cqw, 40px);
  aspect-ratio: 1;
  border: 1.5px dashed #b97b37;
  background: #ffedc5;
  border-radius: 9px;
}
.basket svg {
  width: 85%;
}
.report small {
  display: block;
  color: #54616c;
  font-size: 13px;
  margin-top: 3px;
}
.assist {
  padding: 10px 18px;
  font-weight: bold;
  background: #ffcf74;
  color: #4f2e26;
  border: 2px solid;
  border-radius: 10px;
  box-shadow: 0 3px #4f2e26;
}
.assist:active {
  transform: translateY(2px);
  box-shadow: none;
}
.assist:hover {
  background: #ffde93;
}
.resting :deep(*) {
  animation-play-state: paused !important;
}
@keyframes pop {
  from {
    transform: scale(0.3);
  }
  60% {
    transform: scale(1.13) translateY(-12%);
  }
}
@keyframes happy {
  50% {
    transform: translateY(-9%);
  }
}
@keyframes glisten {
  50% {
    opacity: 0.2;
  }
}
@container (max-width:670px) {
  .report {
    grid-template-columns: 1fr auto;
    font-size: 14px;
  }
  .basket {
    grid-column: 1/-1;
    justify-content: center;
  }
  .assist {
    padding: 10px;
    gap: 4px;
  }
  .report small {
    font-size: 12px;
  }
}
@container (max-width:520px) {
  .bay .crabber {
    bottom: 20%;
    left: 7%;
    width: 14%;
  }
  .tide {
    padding: 2px 6px;
    font-size: 12px;
  }
}
</style>
