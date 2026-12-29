<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import {
  Shuffle,
  Leaf,
  Compass,
  Palette,
  ArrowRight,
  RotateCw,
  Ticket,
  Gift,
} from 'lucide-vue-next'
import { prefs } from '../../system'
import Guest from '../../fair/ice/Guest.vue'
import Train from './Train.vue'
import { stops } from './routes'

const moods = [
  { name: '随缘', icon: Shuffle },
  { name: '放松', icon: Leaf },
  { name: '探索', icon: Compass },
  { name: '创作', icon: Palette },
]
const riders = [
  ['桃桃兔', '偷偷塞给你一颗草莓糖。'],
  ['松果熊', '把靠窗的座位让给了你。'],
  ['团团熊猫', '想和你一起数山上的小树。'],
]
const mood = ref(0)
const serial = ref(0)
const rider = ref(-1)
const seen = new Set<string>()
const target = shallowRef(stops[0])
const blocked = computed(() => target.value.busy?.())
const golden = computed(() => serial.value % 5 === 0)

function draw(choice: number) {
  if (mood.value !== choice) seen.clear()
  mood.value = choice
  const pool = stops.filter(
    (stop) => (!choice || stop.line === choice - 1) && !stop.busy?.(),
  )
  if (pool.every((stop) => seen.has(stop.name))) seen.clear()
  const next = pool.filter(
    (stop) => !seen.has(stop.name) && (!serial.value || stop !== target.value),
  )
  target.value = next[Math.floor(Math.random() * next.length)]
  seen.add(target.value.name)
  rider.value = -1
  serial.value++
}
function reveal() {
  if (rider.value < 0) rider.value = Math.floor(Math.random() * riders.length)
}
draw(0)
</script>
<template>
  <div class="tickets" :class="{ move: prefs.animation }">
    <h3>今天想怎么逛？</h3>
    <div role="group" aria-label="按心情抽车票" class="moods">
      <button
        v-for="(item, i) of moods"
        :key="i"
        :aria-pressed="mood === i"
        @click="draw(i)"
      >
        <component :is="item.icon" :size="17" />{{ item.name }}
      </button>
    </div>
    <div class="pass" :class="{ golden }" :data-line="target.line">
      <button
        class="main"
        :aria-label="'出发去' + target.name"
        :disabled="!!blocked"
        @click="target.go"
      >
        <Train class="scene" :key="serial" :line="target.line" :gold="golden" />
        <span class="info" aria-live="polite">
          <span class="line"
            ><Ticket :size="17" />{{
              golden ? '彩虹特别号' : moods[target.line + 1].name + '专列'
            }}
            · 下一站</span
          >
          <strong>{{ target.name }}</strong>
          <span class="hint">{{ target.hint }}</span>
        </span>
      </button>
      <button
        class="stub"
        :aria-label="
          rider < 0 ? '揭晓你的邻座' : '你的邻座是' + riders[rider][0]
        "
        :aria-disabled="rider >= 0"
        @click="reveal"
      >
        <small>YPF · {{ String(serial).padStart(3, '0') }}</small>
        <span class="portrait" :class="{ shown: rider >= 0 }">
          <Guest v-if="rider >= 0" :id="rider" happy />
          <Gift v-else :size="29" />
        </span>
        <b>{{ rider < 0 ? '揭晓邻座' : riders[rider][0] }}</b>
        <span class="barcode" aria-hidden="true"></span>
      </button>
    </div>
    <p role="status">
      {{
        blocked ||
        (rider < 0 ? '点一下票根，看看谁和你同车。' : riders[rider].join(''))
      }}
    </p>
    <div class="actions">
      <button class="again" @click="draw(mood)">
        <RotateCw :size="18" />换一张
      </button>
      <button class="start" :disabled="!!blocked" @click="target.go">
        出发<ArrowRight :size="19" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.tickets {
  container-type: inline-size;
  min-height: calc(100% - 49px);
  color: #342941;
  background-color: #fff8e8;
  background-image: radial-gradient(#ddc6a9 1px, transparent 1px);
  background-size: 15px 15px;
  padding: clamp(12px, 4cqw, 22px);
  font-weight: 600;
  touch-action: manipulation;
  user-select: none;
}
h3 {
  font-size: 17px;
  margin: 0 0 10px;
}
.moods,
.actions {
  display: flex;
  gap: 8px;
}
.moods button,
.actions button {
  flex: 1;
  min-height: 39px;
  background: #fffef6;
  border: 2px solid #554052;
  border-radius: 10px;
  box-shadow: 0 2px #554052;
  font-weight: bold;
  gap: 5px;
}
.moods button:hover,
.actions button:hover {
  background: #ffefb6;
}
.moods button[aria-pressed='true'] {
  background: #ffcd88;
  box-shadow: none;
  transform: translateY(2px);
}
.moods button:nth-child(2)[aria-pressed='true'] {
  background: #abefd2;
}
.moods button:nth-child(3)[aria-pressed='true'] {
  background: #ffc2ac;
}
.moods button:nth-child(4)[aria-pressed='true'] {
  background: #d6ccff;
}
.pass {
  --paper: #c2f0d7;
  --accent: #16665c;
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(74px, 21cqw, 112px);
  margin-top: 18px;
  border: 2px solid #3c3048;
  background: #fffdf4;
  border-radius: 14px;
  box-shadow:
    0 4px #654557,
    0 8px 14px #5025371c;
  overflow: hidden;
}
.pass[data-line='1'] {
  --paper: #ffd0af;
  --accent: #953d38;
}
.pass[data-line='2'] {
  --paper: #ddd6ff;
  --accent: #584391;
}
.pass.golden {
  --paper: #ffe599;
  --accent: #91400b;
  box-shadow:
    0 4px #66413b,
    0 0 0 5px #ffcd5480;
}
.main,
.stub {
  flex-direction: column;
  align-items: stretch;
  gap: 0;
  justify-content: start;
}
.main:hover {
  background: #fff5d5;
}
.main:focus-visible,
.stub:focus-visible {
  outline-offset: -4px;
}
.scene {
  width: 100%;
  height: clamp(111px, 28cqw, 151px);
  border-bottom: 2px solid #3c3048;
}
.info {
  display: flex;
  flex-direction: column;
  align-items: start;
  text-align: left;
  padding: 12px 18px;
  font-size: 14px;
  gap: 2px;
}
.line {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
  color: var(--accent);
  font-size: 13px;
}
strong {
  font-size: clamp(20px, 5.6cqw, 28px);
  line-height: 1.35;
  letter-spacing: 1px;
}
.hint {
  color: #684f55;
}
.stub {
  position: relative;
  align-items: center;
  justify-content: space-evenly;
  background: var(--paper);
  border-left: 2px dashed #634b51;
  font-size: 14px;
}
.stub::before,
.stub::after {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  background: #fff8e8;
  border: 2px solid #3c3048;
  border-radius: 50%;
  left: -11px;
  top: -11px;
}
.stub::after {
  top: auto;
  bottom: -11px;
}
.stub small {
  font: bold 12px monospace;
}
.stub[aria-disabled='true'] {
  cursor: default;
}
.portrait {
  width: 70%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  color: var(--accent);
  background: #fffdf1;
  border: 2px dashed var(--accent);
  border-radius: 50%;
  transform: rotate(8deg);
}
.portrait.shown,
.stub:hover .portrait {
  transform: rotate(-8deg);
}
.portrait.shown svg {
  width: 86%;
}
.barcode {
  width: 73%;
  height: 34px;
  background: repeating-linear-gradient(
    90deg,
    #403448 0 3px,
    transparent 3px 6px,
    #403448 6px 7px,
    transparent 7px 10px,
    #403448 10px 12px,
    transparent 12px 14px,
    #403448 14px 19px,
    transparent 19px 21px
  );
}
p {
  font-size: 14px;
  text-align: center;
  margin: 15px 0 12px;
  color: #764444;
}
.actions {
  gap: 12px;
}
.actions button {
  min-height: 44px;
  font-size: 16px;
  box-shadow: 0 3px #554052;
}
.actions button:not(:disabled):active {
  box-shadow: none;
  transform: translateY(3px);
}
.actions .start {
  flex: 1.4;
  background: #ffb081;
}
.actions .start:not(:disabled):hover {
  background: #ff9b68;
}
@media (prefers-reduced-motion: no-preference) {
  .move .shown svg {
    animation: pop 0.25s ease-out;
  }
}
@keyframes pop {
  from {
    transform: scale(0.3);
  }
}
@container (max-width:415px) {
  .info {
    padding: 10px 12px;
    font-size: 13px;
  }
  .hint {
    min-height: 39px;
  }
  .moods,
  .actions {
    gap: 6px;
  }
  .moods button {
    font-size: 14px;
    gap: 3px;
  }
  .stub,
  .line,
  p {
    font-size: 13px;
  }
  .stub small {
    font-size: 11px;
  }
}
@container (max-width:305px) {
  .moods button {
    font-size: 13px;
  }
  .moods svg {
    width: 14px;
  }
  .info {
    padding: 10px;
  }
}
</style>
