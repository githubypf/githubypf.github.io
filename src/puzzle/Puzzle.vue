<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import {
  Award,
  Check,
  Eye,
  Lightbulb,
  Pause,
  Play,
  Shuffle,
  Undo2,
} from 'lucide-vue-next'
import AwayScene from '../outing/AwayScene.vue'
import Sunset from '../outing/Sunset.vue'
import { sprite } from '../outing/print'
import {
  deal,
  exchange,
  levels,
  restore,
  scenes,
  storageKey,
  suggest,
  total,
} from './puzzle'

const props = defineProps<{ active: boolean }>()
const sources = ref<HTMLElement>()
const images = ref<string[]>([])
const failed = ref(false)
const transient = ref(false)
const hidden = ref(document.hidden)
const paused = ref(false)
const preview = ref(false)
const confirming = ref(false)
const selected = ref(-1)
const hint = ref<number[]>([])
const firstWin = ref(false)
const bestWin = ref(false)
const idle = computed(() => !props.active || paused.value || hidden.value)

// Each illustration is rasterized just once, then shared by all its pieces.
async function prepare() {
  failed.value = false
  const illustrations = sources.value!.querySelectorAll('svg')
  try {
    const pictures = await Promise.all(
      Array.from(illustrations, async (svg) => {
        const picture = await sprite(svg)
        const canvas = document.createElement('canvas')
        canvas.width = picture.naturalWidth
        canvas.height = picture.naturalHeight
        canvas.getContext('2d')!.drawImage(picture, 0, 0)
        return canvas.toDataURL()
      }),
    )
    images.value = pictures
  } catch {
    failed.value = true
  }
}
function read() {
  try {
    return restore(localStorage.getItem(storageKey))
  } catch {
    transient.value = true
    return restore(null)
  }
}
const album = reactive(read())
const scene = computed(() => Math.floor(album.current / levels.length))
const level = computed(() => album.current % levels.length)
const grid = computed(() => levels[level.value])
const board = computed(() => album.boards[album.current])
const found = computed(
  () => board.value.tiles.filter((tile, i) => tile === i).length,
)
const won = computed(() => found.value === board.value.tiles.length)
const stamps = computed(
  () => Object.values(album.boards).filter((b) => b.best).length,
)
const empty = computed(() => !images.value.length)
const blocked = computed(
  () =>
    idle.value || won.value || preview.value || confirming.value || empty.value,
)
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(album))
  } catch {
    transient.value = true
  }
}
function visibility() {
  hidden.value = document.hidden
}
onMounted(() => {
  prepare()
  save()
  document.addEventListener('visibilitychange', visibility)
})
onUnmounted(() => document.removeEventListener('visibilitychange', visibility))
function clearSelection() {
  selected.value = -1
  hint.value = []
}
function choose(id: number, reshuffle = false) {
  if (reshuffle || !album.boards[id])
    album.boards[id] = deal(id, album.boards[id]?.best)
  album.current = id
  firstWin.value = bestWin.value = preview.value = confirming.value = false
  clearSelection()
  save()
}
function next() {
  for (let offset = 1; offset <= total; offset++) {
    const theme = (scene.value + offset) % scenes.length
    const difficulty =
      (level.value + Math.floor(offset / scenes.length)) % levels.length
    const id = theme * levels.length + difficulty
    if (!album.boards[id]?.best) {
      choose(id)
      return
    }
  }
  choose(album.current, true)
}
function shuffle() {
  if (board.value.moves && !won.value) {
    preview.value = false
    confirming.value = true
  } else choose(album.current, true)
}
function swap(a: number, b: number) {
  if (blocked.value || a === b || board.value.tiles[b] === b) return
  const previous = board.value.best
  exchange(board.value, a, b)
  if (won.value) {
    firstWin.value = !previous
    bestWin.value = previous > board.value.best
  }
  clearSelection()
  save()
}
function select(i: number, event: MouseEvent) {
  if (blocked.value || (event.detail && dragged)) return
  if (selected.value === i) clearSelection()
  else if (selected.value === -1) {
    if (!hint.value.includes(i)) hint.value = []
    selected.value = i
  } else swap(selected.value, i)
}
function suggestPair() {
  preview.value = false
  hint.value = suggest(board.value.tiles, selected.value)
}
const held = ref(-1)
const target = ref(-1)
let x = 0,
  y = 0,
  dragged = false
function grab(e: PointerEvent, i: number) {
  if (!e.isPrimary || e.button !== 0 || blocked.value) return
  const tile = e.currentTarget as HTMLElement
  tile.setPointerCapture(e.pointerId)
  x = e.clientX
  y = e.clientY
  dragged = false
  held.value = i
}
function over(e: PointerEvent) {
  const tile = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest('[data-slot]')
  if (
    !tile ||
    tile.parentElement !== (e.currentTarget as HTMLElement).parentElement
  )
    return -1
  return Number(tile.getAttribute('data-slot'))
}
function move(e: PointerEvent) {
  if (
    !e.isPrimary ||
    held.value < 0 ||
    (!dragged && Math.hypot(e.clientX - x, e.clientY - y) < 6)
  )
    return
  dragged = true
  target.value = over(e)
}
function drop(e: PointerEvent) {
  if (!e.isPrimary) return
  const end = over(e)
  if (held.value >= 0 && dragged && end >= 0) swap(held.value, end)
  release()
}
function release() {
  held.value = target.value = -1
}
watch(blocked, release)
const message = computed(() => {
  if (idle.value) return '已暂停，进度会保留。'
  if (preview.value) return '这是完整的风景。点图片回到拼图。'
  if (won.value) {
    if (firstWin.value)
      return '新邮票入册！' + scenes[scene.value] + ' · ' + grid.value.name
    if (bestWin.value) return '刷新了自己的最少步数！'
    return '拼好啦！这张风景已经收进邮册。'
  }
  if (hint.value.length) return '把两块有星标的碎片交换一下。'
  if (selected.value !== -1) return '再点另一块交换，点原处取消。'
  return '点两块交换，也可以拖动。拼对就固定。'
})
</script>
<template>
  <div class="puzzle">
    <div v-if="empty" hidden ref="sources">
      <AwayScene v-for="i in 3" :key="i" :index="i - 1" />
      <Sunset />
    </div>
    <header>
      <b class="destination">{{ scenes[scene] }}</b>
      <span class="steps"
        >{{ board.moves }} 步 · 最佳
        {{ board.best ? board.best + ' 步' : '—' }}</span
      >
      <div class="levels" role="group" aria-label="难度">
        <button
          v-for="(l, i) in levels"
          :key="l.name"
          :aria-pressed="level === i"
          @click="choose(scene * levels.length + i)"
        >
          {{ l.name }} {{ l.columns * l.rows }}片
        </button>
      </div>
    </header>
    <div
      class="frame"
      :style="{
        '--art': 'url(' + images[scene] + ')',
        '--cols': grid.columns,
        '--rows': grid.rows,
        aspectRatio: scene === 3 ? '320/144' : '320/134',
      }"
    >
      <div v-if="empty" class="screen">
        <button v-if="failed" class="btn" @click="prepare">
          图片加载失败，点此重试
        </button>
        <span v-else>正在冲洗照片…</span>
      </div>
      <div v-else-if="idle" class="screen">
        <button v-if="paused" class="btn" @click="paused = false">
          <Play :size="17" />继续拼图
        </button>
        <b v-else>已暂停</b>
      </div>
      <div v-else-if="confirming" class="screen">
        <b>要重新打乱这一局吗？</b>
        <div>
          <button class="btn" @click="confirming = false">继续拼</button>
          <button class="btn primary" @click="choose(album.current, true)">
            打乱重开
          </button>
        </div>
      </div>
      <button
        v-else-if="preview"
        class="photo"
        aria-label="返回拼图"
        @click="preview = false"
      ></button>
      <div
        v-else-if="won"
        class="photo"
        role="img"
        :aria-label="'完成的' + scenes[scene]"
      >
        <div v-if="firstWin || bestWin" class="seal">
          <Award :size="24" />{{ firstWin ? '新邮票' : '新纪录' }}
        </div>
      </div>
      <div v-else class="pieces" role="group" aria-label="旅行拼图碎片">
        <button
          v-for="(tile, i) in board.tiles"
          :key="i"
          :data-slot="i"
          :data-piece="tile"
          class="piece"
          :disabled="i === tile"
          :aria-pressed="selected === i"
          :aria-label="
            '位置 ' +
            (i + 1) +
            '，第 ' +
            (tile + 1) +
            ' 块' +
            (tile === i ? '，已归位' : hint.includes(i) ? '，提示' : '')
          "
          :class="{
            suggested: hint.includes(i),
            focus:
              selected === i || target === i || (held === i && target !== -1),
          }"
          :style="{
            backgroundPosition:
              ((tile % grid.columns) / (grid.columns - 1)) * 100 +
              '% ' +
              (Math.floor(tile / grid.columns) / (grid.rows - 1)) * 100 +
              '%',
          }"
          @click="select(i, $event)"
          @pointerdown="grab($event, i)"
          @pointermove="move"
          @pointerup="drop"
          @lostpointercapture="release"
          @pointercancel="release"
        >
          <Check v-if="tile === i" class="tick" :size="17" :stroke-width="3" />
          <span v-else-if="hint.includes(i)" class="star" aria-hidden="true"
            >★</span
          >
        </button>
      </div>
    </div>
    <div class="tools">
      <div aria-live="polite">
        <b v-if="!won">已归位 {{ found }} / {{ board.tiles.length }}</b>
        <b v-else
          >{{
            board.moves === board.tiles.length - 1
              ? '完美路线！'
              : '旅途完成！'
          }}{{ board.moves }} 步</b
        >
        <span>{{ message }}</span>
      </div>
      <div class="buttons">
        <button v-if="won" class="btn primary" @click="next">
          {{ stamps === total ? '再拼一局' : '下一关' }}
        </button>
        <template v-else>
          <button
            class="btn"
            :disabled="idle || empty || confirming"
            @click="preview = !preview"
          >
            <Undo2 v-if="preview" :size="16" /><Eye v-else :size="16" />{{
              preview ? '返回' : '原图'
            }}
          </button>
          <button
            class="btn"
            :disabled="idle || empty || confirming"
            @click="suggestPair"
          >
            <Lightbulb :size="16" />提示
          </button>
          <button
            class="btn"
            :disabled="empty || confirming"
            @click="paused = !paused"
          >
            <Play v-if="paused" :size="16" /><Pause v-else :size="16" />{{
              paused ? '继续' : '暂停'
            }}
          </button>
        </template>
        <button
          class="btn"
          :disabled="idle || empty || confirming"
          @click="shuffle"
        >
          <Shuffle :size="16" />打乱
        </button>
      </div>
    </div>
    <div class="album-title">
      <b>风景邮册</b>
      <span
        >{{ stamps === total ? '全套集齐！' : '已集' }} {{ stamps }} /
        {{ total }}</span
      >
      <small v-if="transient" role="alert">浏览器无法保存，仅本次有效</small>
      <small v-else>每关一枚邮票 · 本机自动保存</small>
    </div>
    <div class="stamps" role="group" aria-label="选择旅行主题">
      <button
        v-for="(name, i) in scenes"
        :key="name"
        :aria-pressed="scene === i"
        @click="choose(i * levels.length + level)"
      >
        <img v-if="images[i]" :src="images[i]" alt="" draggable="false" />
        <b>{{ name }}</b>
        <span class="dots">
          <i
            v-for="(l, j) in levels"
            :key="j"
            :class="{ earned: album.boards[i * levels.length + j]?.best }"
            :title="
              l.name +
              (album.boards[i * levels.length + j]?.best ? '已集齐' : '未完成')
            "
          ></i>
        </span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.puzzle {
  max-width: 956px;
  min-height: 100%;
  margin: auto;
  padding: 14px clamp(12px, 2.4cqw, 20px) 11px;
  color: #25334a;
  font-variant-numeric: tabular-nums;
  user-select: none;
  touch-action: manipulation;
  background:
    repeating-linear-gradient(
        130deg,
        #d46958 0 10px,
        #fff9eb 10px 20px,
        #5689b7 20px 30px,
        #fff9eb 30px 40px
      )
      top/100% 5px no-repeat,
    #fff9eb;
}
header,
.levels,
.tools,
.buttons,
.album-title,
.dots,
.screen div {
  display: flex;
  align-items: center;
  gap: 10px;
}
.destination {
  font-size: 19px;
}
.steps {
  font-size: 14px;
  color: #4f627d;
}
.levels {
  margin-left: auto;
  gap: 4px;
  padding: 3px;
  border: 1px solid #d5c8b0;
  background: #f3e7d2;
  border-radius: 10px;
}
.levels button {
  border: 1px solid transparent;
  border-radius: 7px;
  padding: 6px 11px;
  font-size: 14px;
  font-weight: bold;
}
.levels [aria-pressed='true'] {
  background: #ffda75;
  border-color: #554433;
  box-shadow: 0 2px #554433;
}
.frame {
  position: relative;
  width: 100%;
  margin: 10px auto 12px;
  border: 3px solid #23354e;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px #23354e;
  background: #243c57;
  min-height: 138px;
}
.screen,
.photo,
.pieces {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: #fff4d0;
}
.photo,
.piece {
  background-image: var(--art);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  image-rendering: pixelated;
}
.pieces {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
  touch-action: none;
}
.piece {
  position: relative;
  background-size: calc(var(--cols) * 100%) calc(var(--rows) * 100%);
  box-shadow:
    inset 0 0 0 1.5px #142b4bbf,
    inset 0 3px #ffffff96;
  cursor: grab;
  -webkit-touch-callout: none;
}
.piece:disabled {
  opacity: 1;
  cursor: default;
  box-shadow: inset 0 0 0 1px #25493855;
}
.piece:focus-visible {
  outline-offset: -4px;
}
.piece:not(:disabled):hover {
  filter: brightness(1.09);
}
.piece.suggested {
  box-shadow: inset 0 0 0 4px #fff07e;
}
.piece:not(:disabled).focus {
  box-shadow:
    inset 0 0 0 2px #19314b,
    inset 0 0 0 6px #ffcd30,
    inset 0 0 0 7px #19314b;
  cursor: grabbing;
}
.tick,
.star {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background: #167557;
  color: white;
  border: 1px solid white;
  border-radius: 50%;
}
.star {
  background: #ffdb58;
  color: #5a390e;
  padding: 0 3px;
  border-color: #513315;
}
.seal {
  position: absolute;
  bottom: 6%;
  right: 4%;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  background: #fff3c9;
  border: 3px double #b24332;
  color: #ac3629;
  transform: rotate(-7deg);
  font-weight: bold;
  animation: stamp 0.32s ease-out;
}
@keyframes stamp {
  from {
    transform: rotate(-15deg) scale(1.9);
    opacity: 0;
  }
}
.tools {
  justify-content: space-between;
}
.tools span {
  display: block;
  color: #465977;
  font-size: 13px;
  margin-top: 3px;
}
.buttons {
  gap: 7px;
}
.buttons button {
  padding: 7px 10px;
  font-size: 14px;
  min-height: 36px;
}
.album-title {
  margin: 10px 0 6px;
  border-top: 2px dashed #dcc7a5;
  padding-top: 7px;
}
.album-title span {
  font-size: 13px;
  font-weight: bold;
  color: #9b4726;
}
.album-title small {
  margin-left: auto;
  color: #56647b;
}
.stamps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.stamps button {
  border: 2px solid #d0c0a3;
  padding: 5px 5px 4px;
  border-radius: 8px;
  background: #fffef9;
  display: grid;
  grid-template-columns: 1fr auto;
  text-align: left;
  font-size: 13px;
  gap: 5px;
}
.stamps img {
  width: 100%;
  height: clamp(53px, 7cqw, 74px);
  object-fit: cover;
  border-radius: 4px;
  grid-column: 1/-1;
  image-rendering: pixelated;
}
.stamps [aria-pressed='true'] {
  border-color: #28496a;
  background: #cbe9ff;
  box-shadow: 0 2px #28496a;
}
.stamps button:hover {
  border-color: #28496a;
}
.dots {
  gap: 3px;
}
.dots i {
  width: 8px;
  height: 8px;
  border: 1px solid #aeb8bf;
  border-radius: 50%;
  background: #fff;
}
.dots .earned {
  border-color: #9c4a16;
  background: #ffbc26;
}
@container (max-width:680px) {
  header {
    flex-wrap: wrap;
    justify-content: space-between;
  }
  .levels {
    width: 100%;
    gap: 3px;
  }
  .levels button {
    flex: 1;
    padding: 7px 1px;
    font-size: 13px;
  }
  .tools {
    align-items: flex-start;
    flex-direction: column;
  }
  .buttons {
    width: 100%;
    gap: 5px;
  }
  .buttons button {
    flex: 1;
    padding: 7px 2px;
    font-size: 13px;
    gap: 3px;
  }
  .destination {
    font-size: 17px;
  }
  .steps,
  .tools span {
    font-size: 12px;
  }
  .stamps {
    grid-template-columns: repeat(2, 1fr);
  }
  .album-title {
    flex-wrap: wrap;
    gap: 4px 8px;
  }
  .album-title small {
    font-size: 11px;
  }
}
</style>
