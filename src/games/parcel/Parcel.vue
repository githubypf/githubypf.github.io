<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { prefs } from '../../system'
import Puppy from '../../outing/Puppy.vue'
import Tile from './Tile.vue'
import {
  columns,
  routes,
  delivered,
  move,
  step,
  walk,
  type Turn,
} from './routes'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ win: [score: number] }>()
const key = 'ypf-parcel-v1'
const level = ref(0)
const route = computed(() => routes[level.value])
const best = ref(routes.map(() => 0))
const path = ref('')
const turns = ref<Turn[]>([])
const current = computed(() => turns.value[turns.value.length - 1])
const done = computed(() => delivered(route.value, current.value))
const score = computed(
  () =>
    (level.value + 1) * 100 +
    Math.max(0, 100 - 3 * (path.value.length - route.value.par)),
)
const hint = ref('')
const facing = ref(false)
const temporary = ref(false)
const types = ['爱心', '菱形', '星星']
const arrows = ['右', '下', '左', '上']
const addresses = computed(() =>
  route.value.goals.map((target, i) => current.value.boxes[i] === target),
)
const unlocked = computed(() =>
  Math.min(routes.length - 1, best.value.filter(Boolean).length),
)
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        level: level.value,
        path: path.value,
        best: best.value,
      }),
    )
    temporary.value = false
  } catch {
    temporary.value = true
  }
}
function start(i: number) {
  level.value = i
  turns.value = [route.value.initial]
  path.value = ''
  hint.value = ''
  facing.value = false
}
function load() {
  start(0)
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (!data || !Array.isArray(data.best)) return
    for (let i = 0; i < routes.length; i++) {
      const n = data.best[i]
      if (!Number.isSafeInteger(n) || n < routes[i].par) break
      best.value[i] = n
    }
    if (
      !Number.isInteger(data.level) ||
      data.level < 0 ||
      data.level > unlocked.value
    )
      return
    start(data.level)
    if (typeof data.path !== 'string' || !/^[0-3]{0,4096}$/.test(data.path))
      return
    for (const d of data.path) {
      if (done.value || !advance(Number(d))) return start(level.value)
    }
    if (done.value && !best.value[level.value]) start(level.value)
  } catch (error) {
    temporary.value = !(error instanceof SyntaxError)
  }
}
function select(i: number) {
  if (i < 0 || i > unlocked.value) return
  start(i)
  save()
}
function advance(d: number) {
  const next = move(route.value, current.value, d)
  if (!next) return false
  if (d === 0 || d === 2) facing.value = d === 0
  turns.value.push(next)
  path.value += d
  return true
}
load()
function play(dirs: number[]) {
  if (!props.active || done.value || !dirs.length) return
  const before = path.value.length
  hint.value = ''
  for (const d of dirs) {
    if (!advance(d)) {
      hint.value = '这边过不去，换一面试试。'
      break
    }
    if (done.value) {
      best.value[level.value] = Math.min(
        best.value[level.value] || Infinity,
        path.value.length,
      )
      emit('win', score.value)
      break
    }
  }
  if (
    !done.value &&
    current.value.boxes.some((at, i) => {
      const wall = (d: number) => step(route.value, at, d) < 0
      return !addresses.value[i] && (wall(0) || wall(2)) && (wall(1) || wall(3))
    })
  )
    hint.value = '邮包卡在角落了，点「撤销」退一步吧。'
  if (path.value.length !== before) save()
}
function undo() {
  if (!props.active || done.value || !path.value) return
  turns.value.pop()
  path.value = path.value.slice(0, -1)
  hint.value = ''
  save()
}
function tap(at: number) {
  if (done.value) return
  const dog = current.value.dog
  if (dog === at) {
    hint.value = '汪！我准备好啦。'
    return
  }
  const adjacent = arrows.findIndex((_, d) => step(route.value, dog, d) === at)
  if (adjacent >= 0) return play([adjacent])
  if (current.value.boxes.includes(at)) {
    hint.value = '先走到邮包旁，再点邮包推一格。'
    return
  }
  const steps = walk(route.value, current.value, at)
  if (steps) play(steps)
  else hint.value = '路被挡住啦，试试另一边。'
}
function keys(e: KeyboardEvent) {
  if (
    !props.active ||
    e.defaultPrevented ||
    (e.target instanceof HTMLElement &&
      e.target.matches('input, textarea, select, [contenteditable=true]')) ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.isComposing ||
    document.querySelector('dialog[open]')
  )
    return
  const d = [
    'ArrowRight',
    'ArrowDown',
    'ArrowLeft',
    'ArrowUp',
    'd',
    's',
    'a',
    'w',
  ].indexOf(e.key)
  if (d < 0 && e.key !== 'z') return
  e.preventDefault()
  if (d === -1) undo()
  else play([d % 4])
}
onMounted(() => window.addEventListener('keydown', keys))
onUnmounted(() => window.removeEventListener('keydown', keys))
const locate = (cell: number) => ({
  left: ((cell % columns) * 100) / columns + '%',
  top: (Math.floor(cell / columns) * 100) / 6 + '%',
})
function describe(i: number) {
  const c = route.value.map[i]
  const box = current.value.boxes.indexOf(i)
  if (current.value.dog === i) return '小狗'
  if (box !== -1) return types[box] + '邮包'
  if ('ABC'.includes(c)) return types['ABC'.indexOf(c)] + '小屋'
  if ('abc'.includes(c)) return types['abc'.indexOf(c)] + '投递格'
  return c === '#' ? '树' : c === '~' ? '池塘' : '空地'
}
</script>
<template>
  <div class="parcel-game" :class="{ still: !active || !prefs.animation }">
    <div class="layout">
      <div class="map">
        <div class="heading">
          <b>第 {{ level + 1 }} 关 · {{ route.name }}</b
          ><span>{{ path.length }} 步 · 最少 {{ route.par }} 步</span>
        </div>
        <div class="board" :key="level" role="group" aria-label="送信地图">
          <button
            v-for="(kind, i) in route.map.split('')"
            :key="i"
            :class="{ shade: (i + Math.floor(i / columns)) % 2 }"
            :aria-label="
              describe(i) +
              '，第' +
              (Math.floor(i / columns) + 1) +
              '行第' +
              ((i % columns) + 1) +
              '列'
            "
            tabindex="-1"
            @click="tap(i)"
          >
            <Tile :kind="'123'.includes(kind) ? '.' : kind" :index="i" />
          </button>
          <Tile
            v-for="(box, i) in current.boxes"
            :key="'box' + i"
            class="piece"
            :kind="String(i + 1)"
            :index="box"
            :done="addresses[i]"
            :style="locate(box)"
          />
          <div class="piece dog" :style="locate(current.dog)">
            <Puppy :closed="done" :class="{ flip: facing }" />
            <svg
              viewBox="0 0 24 11"
              class="cap"
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              <path fill="#243052" d="M1 3h4V1h14v2h4v5h-3v2H4V8H1Z" />
              <path fill="#4692df" d="M3 4h3V2h12v2h3v3H3Z" />
              <path fill="#ffdb7b" d="M10 3h4v3h-4Z" />
              <path fill="#295bb2" d="M5 8h14v1H5Z" />
            </svg>
          </div>
        </div>
      </div>
      <div class="guide">
        <div class="letter" :class="{ success: done }" role="status">
          <b v-if="done"
            >{{
              level === routes.length - 1
                ? '全镇的信都送到啦！'
                : '汪！签收啦！'
            }}
            · {{ score }} 分</b
          >
          <b v-else
            >已送达 {{ addresses.filter(Boolean).length }} /
            {{ addresses.length }}</b
          >
          <div>
            {{
              done
                ? '本关最佳 ' +
                  best[level] +
                  ' 步。' +
                  (path.length === route.par
                    ? '一步也没多走！'
                    : '要不要试试更短的路？')
                : hint || route.hint
            }}
          </div>
        </div>
        <div v-if="done" class="again">
          <button @click="select(level)">重玩本关</button>
          <button class="advance" @click="select((level + 1) % routes.length)">
            {{ level === routes.length - 1 ? '再走一轮' : '下一关 →' }}
          </button>
        </div>
        <div v-else class="play">
          <div class="dpad">
            <button
              v-for="(dir, d) in arrows"
              :key="dir"
              :aria-label="'向' + dir"
              @click="play([d])"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 16 16"
                :style="{ transform: 'rotate(' + d * 90 + 'deg)' }"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M1 6h7V2h2v2h2v2h2v4h-2v2h-2v2H8v-4H1Z"
                />
              </svg>
            </button>
          </div>
          <div class="actions">
            <button :disabled="!path" @click="undo">撤销</button>
            <button @click="select(level)">重玩</button>
          </div>
        </div>
        <div class="stops" role="group" aria-label="选择关卡">
          <button
            v-for="(r, i) in routes"
            :key="r.name"
            :aria-pressed="level === i"
            :class="{ cleared: best[i] }"
            :disabled="i > unlocked"
            :title="r.name + (best[i] ? ' · 最佳 ' + best[i] + ' 步' : '')"
            @click="i !== level && select(i)"
          >
            {{ i + 1 }}
          </button>
        </div>
        <small>{{
          temporary
            ? '浏览器暂时无法保存进度。'
            : '点空地走路，点相邻邮包推一格。方向键移动，Z 撤销。'
        }}</small>
      </div>
    </div>
  </div>
</template>
<style scoped>
.parcel-game {
  container-type: inline-size;
  color: #423044;
  user-select: none;
  touch-action: manipulation;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.95fr) minmax(228px, 1fr);
  gap: clamp(12px, 2.4cqw, 24px);
  max-width: 860px;
  margin: auto;
  align-items: center;
  font-size: 14px;
}
.map {
  background: #ffdf9a;
  border: 2px solid #473245;
  border-radius: 13px;
  padding: 0 10px 11px;
  box-shadow: 0 4px #473245;
}
.heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 2px;
}
.heading span {
  font-size: 12px;
}
.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(6, 1fr);
  aspect-ratio: 8/6;
  border: 2px solid #614433;
  border-radius: 5px;
  overflow: hidden;
  background: #ffdd9b;
}
.board button {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #ffe5ad;
}
.board button.shade {
  background: #f8d89c;
}
.board button svg {
  width: 100%;
  display: block;
}
.piece {
  position: absolute;
  width: 12.5%;
  pointer-events: none;
  transition:
    left 0.11s ease-out,
    top 0.11s ease-out;
}
.dog {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
}
.dog > svg:first-child {
  width: 91%;
  margin-top: 5%;
  filter: drop-shadow(0 2px #6034214a);
}
.flip {
  transform: scaleX(-1);
}
.cap {
  width: 48%;
  position: absolute;
  top: 1%;
  left: 20%;
}
.dog:has(.flip) .cap {
  left: 32%;
}
.guide {
  display: grid;
  gap: 15px;
}
.letter {
  line-height: 1.55;
  border: 2px solid #493345;
  border-radius: 10px;
  padding: 12px;
  background: #fff9e8;
  box-shadow: 0 3px #f4c578;
}
.letter b {
  color: #884625;
  display: block;
  margin-bottom: 3px;
}
.letter.success {
  background: #e2f7c7;
}
.guide button {
  border: 2px solid #473145;
  border-radius: 9px;
  font-weight: bold;
  font-size: 14px;
  background: white;
  min-height: 35px;
  box-shadow: 0 2px #473145;
}
.guide button:active:enabled {
  box-shadow: none;
  transform: translateY(2px);
}
.play {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: 10px;
}
.again {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: 8px;
}
.dpad {
  display: grid;
  grid-template-columns: repeat(3, clamp(39px, 5.5cqw, 48px));
  gap: 5px;
}
.dpad button {
  aspect-ratio: 1;
  background: #cbe9ff;
}
.dpad button:nth-child(1) {
  grid-area: 2/3;
}
.dpad button:nth-child(2) {
  grid-area: 2/2;
}
.dpad button:nth-child(3) {
  grid-area: 2/1;
}
.dpad button:nth-child(4) {
  grid-area: 1/2;
}
.actions {
  display: grid;
  gap: 9px;
  width: 32%;
}
.stops {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 7px;
}
.stops .cleared {
  background: #caf0b5;
}
.stops button[aria-pressed='true'],
.guide .advance {
  background: #ffd667;
}
.guide .advance {
  min-height: 44px;
}
small {
  font-size: 12px;
  color: #62586c;
}
.still :deep(*) {
  animation: none !important;
  transition: none !important;
}
@media (hover: hover) {
  .board button:hover {
    filter: brightness(0.95);
  }
  .guide button:hover:enabled {
    filter: brightness(0.95);
  }
}
@container (max-width:640px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
    max-width: 470px;
    gap: 14px;
  }
  .map {
    padding: 0 5px 5px;
  }
  .guide {
    gap: 10px;
  }
  .letter {
    padding: 7px 10px;
    font-size: 13px;
  }
  .letter b {
    display: inline;
    margin-right: 8px;
  }
  .heading {
    font-size: 13px;
  }
  .stops {
    grid-template-columns: repeat(8, 1fr);
    gap: 4px;
  }
  .stops button {
    min-height: 32px;
  }
  .dpad {
    grid-template-columns: repeat(3, 43px);
  }
}
</style>
