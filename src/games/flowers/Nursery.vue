<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue'
import { Camera, Droplets, Flower2, BookOpen } from 'lucide-vue-next'
import Meadow from '../Meadow.vue'
import { prefs } from '../../system'
import Blossom from './Blossom.vue'
import Butterfly from './Butterfly.vue'
import {
  nursery,
  butterflies,
  butterflyCount,
  flowers,
  fleeting,
  tendFlower,
} from './garden'

const props = defineProps<{ active: boolean; now: number }>()
const selected = ref(0)
const notice = ref('')
let timeout: number
function hint(text: string) {
  notice.value = text
  clearTimeout(timeout)
  timeout = window.setTimeout(() => (notice.value = ''), 2700)
}
onUnmounted(() => clearTimeout(timeout))
function pick(seed: number) {
  selected.value = seed
  hint('选好' + flowers[seed].name + '啦，点空盆或「再种」就能种下。')
}
function inspect(i: number) {
  selected.value = Math.floor(i / 2)
  const name = flowers[selected.value].name
  const n = nursery.album[i]
  hint(
    n
      ? butterflies[i].name + '喜欢' + name + '，已拍到 ' + n + ' 次。'
      : '试试种两盆' + name + '，能引来两种蝴蝶。',
  )
}
const slots = computed(() =>
  nursery.pots.map((p) => {
    const seconds = p ? Math.max(0, Math.ceil((p.ready - props.now) / 1000)) : 0
    const stage =
      p && seconds ? (seconds > flowers[p.seed].seconds * 0.3 ? 0 : 1) : 2
    const guest = p && !seconds && !p.recorded ? p.visitor : null
    const thirsty = p && seconds && !p.watered
    const label = !p
      ? '种花'
      : p.recorded
        ? '再种'
        : guest !== null
          ? '拍照'
          : (thirsty ? '浇水 ' : '') + seconds + '秒'
    return { p, stage, guest, thirsty, label }
  }),
)
const tip = computed(() => {
  if (slots.value.some((s) => s.guest !== null))
    return '蝴蝶来啦！点它拍照，留下花间的回忆。'
  if (slots.value.some((s) => s.thirsty))
    return '再点花盆浇水，就能早一点开花。'
  if (slots.value.every((s) => s.stage !== 2))
    return '离开也会生长，蝴蝶会等你回来。'
  return '选一种花，点花盆种下。每种花能引来两种蝴蝶。'
})
</script>
<template>
  <div class="nursery" :class="{ calm: !active || !prefs.animation }">
    <div class="lawn">
      <Meadow class="view" />
      <div class="pots">
        <button
          v-for="({ p, stage, guest, thirsty, label }, i) in slots"
          :key="i"
          :class="{ ready: guest !== null }"
          :aria-label="`第${i + 1}盆，${flowers[p && !p.recorded ? p.seed : selected].name}，${label}`"
          @click="hint(tendFlower(i, selected))"
        >
          <div class="scene">
            <svg
              class="pot"
              viewBox="0 0 56 70"
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              <path fill="#ad6132" opacity=".4" d="M5 64h46v4H5Z" />
              <path fill="#713630" d="M7 39h42v11h-4v7h-3v9H14v-9h-3v-7H7Z" />
              <path
                fill="#d16342"
                d="M9 41h38v7H9ZM13 51h30v5h-3v8H16v-8h-3Z"
              />
              <path
                fill="#fb9b5b"
                d="M9 42h35v4H9ZM14 51h20v5h-2v7H17v-8h-3Z"
              />
              <path
                fill="#ffe5a0"
                d="M10 44h7v2h-7ZM17 51h3v7h-3ZM24 54h3v2h2v-2h3v4h-2v2h-4v-2h-2Z"
              />
              <path
                :fill="p?.watered ? '#512f30' : '#925032'"
                d="M12 41v-3h4v-2h24v2h4v3Z"
              />
              <path fill="#cb8350" d="M15 38h3v1h-3Zm20-1h4v2h-4Z" />
              <path
                v-if="!p"
                fill="#ffffcd"
                stroke="#698338"
                d="M26 16h4v5h5v4h-5v5h-4v-5h-5v-4h5Z"
              />
            </svg>
            <Blossom v-if="p" :seed="p.seed" :stage="stage" class="plant" />
            <span v-if="p && stage < 2" class="tag">{{
              flowers[p.seed].name
            }}</span>
            <Butterfly v-if="guest !== null" :index="guest" class="guest" />
            <svg
              v-if="p?.watered && stage !== 2"
              class="drops"
              viewBox="0 0 48 32"
              aria-hidden="true"
            >
              <path
                fill="#6de5ff"
                stroke="#2370a8"
                d="M4 13h2v4h2v4H2v-4h2ZM39 7h2v4h2v4h-6v-4h2Z"
              />
            </svg>
          </div>
          <b
            ><Camera v-if="guest !== null" :size="14" /><Droplets
              v-else-if="thirsty"
              :size="14"
              fill="#91d8f6"
            />{{ label }}</b
          >
        </button>
      </div>
      <p role="status">{{ notice || tip }}</p>
    </div>
    <div class="journal">
      <div class="row">
        <Flower2 :size="17" />花种<small>免费种植 · 不花金币</small>
      </div>
      <div class="cards seeds">
        <button
          v-for="(flower, i) in flowers"
          :key="flower.name"
          :aria-pressed="selected === i"
          @click="pick(i)"
        >
          <Blossom :seed="i" />{{ flower.name
          }}<small>{{ flower.seconds }} 秒</small>
        </button>
      </div>
      <div class="row">
        <BookOpen :size="17" />蝴蝶图鉴<small
          >{{ butterflyCount }} / {{ butterflies.length }} 种</small
        >
      </div>
      <div class="cards album">
        <button
          v-for="(bug, i) in butterflies"
          :key="bug.name"
          :class="{ missing: !nursery.album[i] }"
          @click="inspect(i)"
        >
          <Butterfly :index="i" />
          {{ nursery.album[i] ? bug.name : '未遇见' }}
          <small>{{
            nursery.album[i]
              ? nursery.album[i] + ' 张'
              : flowers[Math.floor(i / 2)].name
          }}</small>
        </button>
      </div>
      <small :class="{ warning: fleeting }">{{
        fleeting
          ? '花圃存档暂不可用，进度仅在本页有效。'
          : '点图鉴选花种 · 花开后蝴蝶会一直等你'
      }}</small>
    </div>
  </div>
</template>
<style scoped>
.nursery {
  max-width: 860px;
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
  gap: 16px;
  color: #4b3329;
}
.lawn,
.journal {
  border: 2px solid #493528;
  box-shadow: 0 3px #493528;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.lawn {
  background: #b9dd59;
}
.view {
  width: 100%;
  display: block;
}
.pots {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: end;
  padding: 0 4% 12px;
  gap: 3px;
  background:
    radial-gradient(#91c34b 1.6px, transparent 2px) 2px 6px/31px 26px,
    radial-gradient(#fff493 1.7px, transparent 2px) 10px 0/19px 25px,
    linear-gradient(
      transparent 62%,
      #7ba643 62% 65%,
      #f9d385 65% 70%,
      #ebb066 70%
    );
}
.pots button {
  flex-direction: column;
  justify-content: end;
  gap: 3px;
  position: relative;
  min-width: 0;
}
.scene {
  position: relative;
  width: 100%;
  max-width: 153px;
  aspect-ratio: 56/70;
  display: block;
}
.pot,
.plant,
.guest,
.drops {
  position: absolute;
  display: block;
}
.pot,
.drops {
  inset: 0;
  width: 100%;
}
.plant {
  width: 58%;
  left: 21%;
  bottom: 44%;
}
.guest {
  width: 48%;
  right: 1%;
  top: -10%;
  animation: hovering 3.2s ease-in-out infinite alternate;
  filter: drop-shadow(0 1px white);
}
.pots button:nth-child(2) .guest {
  animation-delay: -2.4s;
}
.pots button:nth-child(3) .guest {
  animation-delay: -4.4s;
}
.tag {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  background: #fff8d8;
  padding: 1px 5px;
  color: #594325;
  border-radius: 6px;
  font-size: 12px;
}
.drops {
  animation: drip 2.4s infinite;
}
.calm * {
  animation-play-state: paused;
}
@keyframes hovering {
  0% {
    transform: translate(3%, 0) rotate(10deg);
  }
  38% {
    transform: translate(-50%, -12%) scaleX(0.7);
  }
  70% {
    transform: translate(-97%, 0) rotate(-11deg);
  }
  100% {
    transform: translate(-77%, 13%);
  }
}
@keyframes drip {
  0% {
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(25%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .guest,
  .drops {
    animation: none;
  }
}
.pots b {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: #fff2ba;
  padding: 4px 5px;
  min-width: 76%;
  border: 1.5px solid #653b2a;
  box-shadow: 0 2px #653b2a;
  border-radius: 9px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.ready b {
  background: #ffc9dc;
}
.pots button:hover b,
.cards button:hover {
  border-color: #b94d47;
  background: #fff3d4;
}
.pots button:active {
  transform: translateY(2px);
}
p {
  border-top: 2px solid #805333;
  background: #fff3cb;
  margin: 0;
  padding: 10px 5px;
  font-weight: bold;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
  min-height: 44px;
  display: grid;
  align-content: center;
}
.journal {
  padding: 12px;
  gap: 8px;
  font-size: 14px;
  background: #fff9e6;
}
.row {
  display: flex;
  align-items: center;
  font-weight: bold;
  gap: 5px;
}
small {
  font-size: 12px;
  text-align: center;
  font-weight: normal;
  color: #71533f;
}
.row small {
  margin-left: auto;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
}
.cards button {
  background: #fffef6;
  border: 1.5px solid #e6ce9f;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  font-weight: bold;
  font-size: 13px;
  padding: 4px 0;
  gap: 0;
}
.cards svg {
  height: 36px;
  width: 42px;
}
.seeds button[aria-pressed='true'] {
  background: #ffdcd6;
  border-color: #bc695d;
}
.album {
  flex: 1;
}
.album button {
  font-size: 12px;
}
.album svg {
  height: 32px;
}
.album .missing svg {
  filter: grayscale(1) brightness(0.6);
  opacity: 0.4;
}
.warning {
  color: #ab3022;
}
@container (max-width:700px) {
  .nursery {
    max-width: 510px;
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .journal {
    padding: 9px;
    gap: 6px;
  }
  .pots {
    padding: 0 2% 10px;
  }
  .pots b {
    font-size: 12px;
  }
  .cards svg {
    height: 30px;
  }
  .album svg {
    height: 27px;
  }
  p {
    font-size: 12px;
    min-height: 40px;
    padding: 6px 5px;
  }
}
</style>
