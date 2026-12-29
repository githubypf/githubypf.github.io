<script setup lang="ts">
import { ref, watch } from 'vue'
import { Camera, Check, Scan, RefreshCw, X, BookOpen } from 'lucide-vue-next'
import { prefs } from '../../system'
import { species, album, birdCount, perches, temporary, record } from './album'
import Grove from './Grove.vue'
import Feathers from './Feathers.vue'

const props = defineProps<{ active: boolean }>()
const flock = ref<{ i: number; spot: number }[]>([])
const taken = ref<number[]>([])
const hint = ref(-1)
const message = ref('')
const selected = ref(-1)
const viewer = ref<HTMLDialogElement>()
const light = ref(0)
const face = (spot: number) => ([2, 3, 6, 7].includes(spot) ? 'scaleX(-1)' : '')
const position = (spot: number) => ({
  left: (perches[spot][0] / 320) * 100 + '%',
  top: (perches[spot][1] / 140) * 100 + '%',
})

function next() {
  if (flock.value.length) light.value = (light.value + 1) % 3
  // Shuffle perches independently. A new visitor always outranks an old friend.
  const ranked = (start: number, fresh: boolean) =>
    [start, start + 1, start + 2, start + 3]
      .map((i) => ({
        i,
        score:
          Math.random() +
          (fresh && album.value[i] ? 4 : 0) +
          (flock.value.some((b) => (fresh ? b.i === i : b.spot === i)) ? 2 : 0),
      }))
      .sort((a, b) => a.score - b.score)
      .map((v) => v.i)
  flock.value = [0, 4].flatMap((start) => {
    const spots = ranked(start, false)
    return ranked(start, true)
      .slice(0, 2)
      .map((i, n) => ({ i, spot: spots[n] }))
  })
  hint.value = -1
  message.value = ''
  taken.value = []
}
next()
function aim() {
  const target = flock.value.find((b) => !taken.value.includes(b.i))
  if (!target) return
  hint.value = target.i
  message.value =
    target.spot < 4
      ? '树枝上有动静，看黄色取景框！'
      : '溪边有位小客人，看黄色取景框！'
}
function snap(i: number, spot: number) {
  if (!props.active || taken.value.includes(i)) return
  const fresh = !album.value[i]
  record(i, spot, light.value)
  taken.value.push(i)
  if (hint.value === i) hint.value = -1
  message.value =
    (fresh ? '新朋友！' : '又见面啦，') +
    species[i][0] +
    (fresh && birdCount.value === species.length
      ? ' · 八种鸟集齐啦！'
      : taken.value.length === 4
        ? ' · 全拍到了！'
        : ' · 已收进图鉴')
}
function view(i: number) {
  selected.value = i
  viewer.value?.showModal()
}
watch(
  () => props.active,
  (active) => {
    if (!active) viewer.value?.close()
    else if (taken.value.length === 4) next()
  },
)
</script>
<template>
  <div class="birding" :class="{ moving: active && prefs.animation }">
    <div class="scene">
      <Grove class="woods" :light="light" />
      <button
        v-for="({ i, spot }, j) in flock"
        :key="spot"
        class="target"
        :aria-label="'拍摄' + species[i][0]"
        :disabled="taken.includes(i)"
        :class="{ aim: hint === i }"
        :style="{ ...position(spot), '--lag': -j * 1.35 + 's' }"
        @click="snap(i, spot)"
      >
        <span :style="{ transform: face(spot) }"><Feathers :i="i" /></span>
        <Check
          v-if="taken.includes(i)"
          class="tick"
          :size="18"
          :stroke-width="4"
        />
      </button>
    </div>
    <div class="shutter">
      <b class="progress"><Camera :size="19" />{{ taken.length }} / 4</b>
      <div role="status">
        {{ message || '点小鸟拍照，树上、溪边各藏了两只。' }}
      </div>
      <button v-if="taken.length < 4" @click="aim">
        <Scan :size="17" />提示
      </button>
      <button class="next" @click="next"><RefreshCw :size="15" />换一批</button>
    </div>
    <div class="caption">
      <BookOpen :size="17" /><b
        >观鸟图鉴 · {{ birdCount }} / {{ species.length }}</b
      >
      <small>{{
        temporary ? '暂时只能保存在本次页面' : '点照片翻看观察笔记'
      }}</small>
    </div>
    <div class="strip">
      <button
        v-for="([name], i) in species"
        :key="name"
        :disabled="!album[i]"
        @click="view(i)"
      >
        <Feathers :i="i" />
        <span>{{ album[i] ? name : i < 4 ? '树梢' : '溪边' }}</span>
      </button>
    </div>
    <dialog ref="viewer" aria-label="观察笔记" @click.self="viewer?.close()">
      <article v-if="selected >= 0 && album[selected]">
        <button aria-label="关闭" class="close" @click="viewer?.close()">
          <X :size="20" />
        </button>
        <div class="photo">
          <div
            class="crop"
            :style="{
              left: 50 - (perches[album[selected]!.spot][0] / 80) * 100 + '%',
              top:
                50 -
                ((perches[album[selected]!.spot][1] - 10) / 48) * 100 +
                '%',
            }"
          >
            <Grove class="woods" :light="album[selected]!.light" />
          </div>
          <Feathers
            class="portrait"
            :style="{ transform: face(album[selected]!.spot) }"
            :i="selected"
          />
        </div>
        <h3>
          {{ species[selected][0]
          }}<small
            >{{ selected < 4 ? '树梢' : '溪边' }} · 拍到
            {{ album[selected]?.count }} 次</small
          >
        </h3>
        {{ species[selected][1] }}
      </article>
    </dialog>
  </div>
</template>
<style scoped>
.scene,
.photo {
  position: relative;
  overflow: hidden;
  border: 2px solid #27334a;
  border-radius: 13px;
  background: #88dabc;
}
.woods {
  width: 100%;
  display: block;
}
.target {
  position: absolute;
  width: 10%;
  aspect-ratio: 1;
  transform: translate(-50%, -81%);
  cursor: crosshair;
  outline-offset: -1px;
}
.target::before {
  content: '';
  position: absolute;
  inset: -10%;
}
.target span {
  width: 75%;
  display: block;
}
.target svg:not(.tick) {
  display: block;
  width: 100%;
  transform-origin: 50% 100%;
}
.target:disabled {
  opacity: 1;
  cursor: default;
}
.target.aim,
.target:focus-visible {
  outline: 3px dashed #ffda44;
  box-shadow:
    0 0 0 2px #4e3915,
    inset 0 0 0 3px #4e3915;
  border-radius: 6px;
}
.tick {
  position: absolute;
  right: -3px;
  top: -3px;
  border: 1px solid #1c4231;
  border-radius: 50%;
  background: #daffae;
  color: #1b5131;
  padding: 1px;
}
.shutter,
.caption,
.progress,
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.shutter {
  margin: 12px 0 17px;
  font-size: 14px;
}
.shutter div {
  flex: 1;
}
.progress {
  white-space: nowrap;
  gap: 6px;
  margin-right: 5px;
}
.shutter button,
.strip button {
  border: 2px solid #293447;
  border-radius: 9px;
  box-shadow: 0 2px #293447;
  background: #fffef9;
  font-weight: bold;
}
.shutter button {
  padding: 7px 12px;
  gap: 4px;
}
.shutter .next {
  background: #ffda74;
}
.shutter button:active,
.strip button:enabled:active {
  transform: translateY(2px);
  box-shadow: none;
}
.caption {
  font-size: 14px;
  margin-bottom: 8px;
}
small {
  font-size: 12px;
  color: #516255;
  margin-left: auto;
  font-weight: 400;
}
.strip {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 7px;
}
.strip button {
  flex-direction: column;
  gap: 0;
  padding: 4px 0;
  font-size: 12px;
  white-space: nowrap;
  background: linear-gradient(#c0edfa, #e7ffcf 65%, #fff 65%);
}
.strip svg {
  width: 42px;
}
.strip button:disabled {
  opacity: 1;
  background: #f2ecdc;
  border: 1px dashed #a69f8e;
  box-shadow: none;
  color: #746e64;
  font-weight: 400;
}
.strip button:disabled svg {
  filter: brightness(0);
  opacity: 0.2;
}
dialog {
  border: 2px solid #293447;
  border-radius: 14px;
  box-shadow: 0 4px #293447;
  padding: 0;
  width: min(340px, 90vw);
  color: inherit;
  background: #fffef8;
}
dialog::backdrop {
  background: #14263c77;
}
article {
  padding: 15px;
}
.close {
  position: absolute;
  right: 9px;
  top: 9px;
  border-radius: 50%;
  background: white;
  width: 32px;
  height: 32px;
  z-index: 1;
  border: 2px solid;
}
.photo {
  aspect-ratio: 80/48;
  border-radius: 7px;
}
.crop {
  position: absolute;
  width: 400%;
}
.portrait {
  position: absolute;
  width: 30%;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
}
h3 {
  margin: 12px 0 4px;
}
@media (hover: hover) {
  .target:hover:enabled {
    outline: 2px dashed white;
    border-radius: 6px;
  }
  .shutter button:hover,
  .strip button:enabled:hover {
    border-color: #be7313;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .moving .target:enabled span svg {
    animation: hop 5.4s steps(5) var(--lag) infinite;
  }
  .moving .target:enabled :deep(.tail) {
    transform-origin: 32% 56%;
    animation: wag 1.8s steps(3) var(--lag) infinite;
  }
  .moving :deep(.scene .waves) {
    animation: drift 4s steps(6) infinite alternate;
  }
  .moving .target:disabled::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    animation: flash 0.4s ease-out;
  }
}
@keyframes hop {
  12%,
  16%,
  70% {
    transform: none;
  }
  14% {
    transform: translateY(-21%);
  }
  75%,
  82% {
    transform: rotate(12deg);
  }
  88% {
    transform: none;
  }
}
@keyframes wag {
  36%,
  60% {
    transform: none;
  }
  45% {
    transform: rotate(26deg);
  }
}
@keyframes drift {
  to {
    transform: translateX(6px);
  }
}
@keyframes flash {
  from {
    background: white;
    box-shadow: 0 0 20px white;
  }
}
@container (max-width:730px) {
  .strip {
    grid-template-columns: repeat(4, 1fr);
  }
}
@container (max-width:600px) {
  .shutter {
    flex-wrap: wrap;
    font-size: 13px;
    margin: 9px 0 13px;
  }
  .shutter div {
    order: 1;
    flex-basis: 100%;
  }
  .progress {
    margin-right: auto;
  }
  .shutter button {
    padding: 7px;
  }
  .strip {
    gap: 6px;
  }
  .strip button {
    font-size: clamp(10px, 3.2cqw, 12px);
  }
  .target::before {
    inset: -20%;
  }
  .tick {
    width: 14px;
    height: 14px;
  }
  .caption {
    font-size: 13px;
    gap: 4px;
  }
  small {
    font-size: 11px;
  }
}
</style>
