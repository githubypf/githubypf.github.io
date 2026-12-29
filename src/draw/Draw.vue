<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  Pencil,
  Eraser,
  Pipette,
  PaintBucket,
  Grid3x3,
  Undo2,
  Redo2,
  Download,
  Trash2,
  Flower2,
} from 'lucide-vue-next'
import {
  colors,
  fill,
  key,
  paper,
  restore,
  stroke,
  sunflower,
  type Art,
  type Size,
} from './pixels'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ pattern: [drawing: HTMLCanvasElement] }>()
const tools = [
  { label: '画笔', icon: Pencil },
  { label: '橡皮', icon: Eraser },
  { label: '取色', icon: Pipette },
  { label: '填色', icon: PaintBucket },
]
const canvas = ref<HTMLCanvasElement>()
const temporary = ref(false)
const tool = ref(0)
const original = ref(false)
const note = ref('')
const prompt = ref<HTMLDialogElement>()
const clearing = ref(false)
function load() {
  try {
    return restore(localStorage.getItem(key))
  } catch {
    temporary.value = true
    return restore(null)
  }
}
let baseline = load()
const state = reactive({
  ...baseline,
  sheets: { 16: baseline.sheets[16].slice(), 32: baseline.sheets[32].slice() },
})
const art = computed(() => state.sheets[state.size])
const empty = computed(() => !art.value.some(Boolean))
function stacks() {
  return { past: [] as Art[], future: [] as Art[] }
}
const history = reactive({ 16: stacks(), 32: stacks() })
const stack = computed(() => history[state.size])
const cursor = ref(0)
const keyboard = ref(false)
let before: Art | undefined,
  pointer = -1,
  last = -1,
  frame = 0
// A gesture may still be in progress when another tab paints. Keep the
// changed pixels of that gesture, and rebase its undo snapshot as well.
function sync(event?: StorageEvent) {
  if (event && event.key !== key && event.key !== null) return
  let latest
  try {
    latest = restore(localStorage.getItem(key))
  } catch {
    temporary.value = true
    return
  }
  for (const n of [16, 32] as const) {
    const incoming = latest.sheets[n]
    const old = baseline.sheets[n]
    if (incoming.every((c, i) => c === old[i])) continue
    const local = state.sheets[n]
    let conflict = false
    incoming.forEach((c, i) => {
      if (c === old[i]) return
      if (local[i] === old[i]) local[i] = c
      else if (local[i] !== c) conflict = true
      if (before && state.size === n) before[i] = c
    })
    history[n] = stacks()
    if (state.size === n) {
      note.value = conflict
        ? '同一格有改动，保留了本页的笔触。'
        : '已同步另一页的画作，撤销从这里开始。'
      redraw()
    }
  }
  baseline = latest
}
function save(field?: 'size' | 'ink' | 'grid') {
  // Drawing and undo already synced before touching their history stacks.
  if (field) sync()
  const setting = field ?? 'size'
  try {
    // A background tab changing its pen must not switch the active canvas.
    const raw = JSON.stringify({
      ...baseline,
      sheets: state.sheets,
      [setting]: state[setting],
    })
    localStorage.setItem(key, raw)
    baseline = restore(raw)
    temporary.value = false
  } catch {
    temporary.value = true
  }
}
function paint() {
  const c = canvas.value!
  const n = state.size
  if (c.width !== n) c.width = c.height = n
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, n, n)
  art.value.forEach((value, i) => {
    if (!value) return
    ctx.fillStyle = value
    ctx.fillRect(i % n, Math.floor(i / n), 1, 1)
  })
}
function redraw() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(paint)
}
function finish() {
  pointer = last = -1
  if (!before) return
  sync()
  const snapshot = before
  before = undefined
  if (snapshot.every((c, i) => c === art.value[i])) return
  stack.value.past.push(snapshot)
  if (stack.value.past.length > 48) stack.value.past.shift()
  stack.value.future = []
  save()
  redraw()
}
function step(redo = false) {
  finish()
  sync()
  const { past, future } = stack.value
  const target = (redo ? future : past).pop()
  if (!target) return
  ;(redo ? past : future).push(art.value)
  state.sheets[state.size] = target
  note.value = ''
  save()
  redraw()
}
function changeSize(n: Size) {
  finish()
  state.size = n
  cursor.value = 0
  note.value = ''
  save('size')
  redraw()
}
function toggleGrid() {
  state.grid = !state.grid
  save('grid')
}
function chooseTool(i: number) {
  finish()
  tool.value = i
  note.value = ''
}
function chooseColor(color: string) {
  if (!color) {
    note.value = '这里是透明的，换个位置试试。'
    return
  }
  state.ink = color
  if (tool.value !== 3) tool.value = 0
  note.value = ''
  save('ink')
}
function place(i: number) {
  if (i < 0) {
    last = -1
    return
  }
  if (i === last) return
  note.value = ''
  if (tool.value === 2) {
    chooseColor(art.value[i])
    return
  }
  before ??= art.value.slice()
  if (tool.value === 3) {
    fill(art.value, state.size, i, state.ink)
    finish()
    return
  }
  stroke(
    art.value,
    state.size,
    last < 0 ? i : last,
    i,
    tool.value === 1 ? '' : state.ink,
  )
  last = i
  redraw()
}
function cell(e: PointerEvent) {
  const r = canvas.value!.getBoundingClientRect()
  const n = state.size
  const x = Math.floor(((e.clientX - r.left) * n) / r.width)
  const y = Math.floor(((e.clientY - r.top) * n) / r.height)
  return x < 0 || x >= n || y < 0 || y >= n ? -1 : y * n + x
}
function begin(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0 || pointer >= 0) return
  keyboard.value = false
  if (tool.value < 2) {
    pointer = e.pointerId
    canvas.value!.setPointerCapture(pointer)
  }
  place(cell(e))
}
function move(e: PointerEvent) {
  if (pointer !== e.pointerId) return
  for (const sample of e.getCoalescedEvents?.() || []) place(cell(sample))
  place(cell(e))
}
function stop(e: PointerEvent) {
  if (pointer !== e.pointerId) return
  if (e.type === 'pointerup') place(cell(e))
  finish()
}
function keyPaint(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || pointer >= 0) return
  const n = state.size
  const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[
    e.key
  ]
  if (!offset && e.key !== ' ' && e.key !== 'Enter') return
  e.preventDefault()
  keyboard.value = true
  if (offset)
    cursor.value = Math.min(n * n - 1, Math.max(0, cursor.value + offset))
  else {
    place(cursor.value)
    finish()
  }
}
function shortcut(e: KeyboardEvent) {
  if (
    !props.active ||
    prompt.value?.open ||
    !(e.metaKey || e.ctrlKey) ||
    e.target instanceof HTMLInputElement
  )
    return
  if (!['z', 'y'].includes(e.key.toLowerCase())) return
  e.preventDefault()
  step(e.shiftKey || e.key.toLowerCase() === 'y')
}
function replace(clear: boolean) {
  finish()
  clearing.value = clear
  if (!empty.value) prompt.value?.showModal()
  else apply()
}
function apply() {
  prompt.value?.close()
  before = art.value.slice()
  state.sheets[state.size] = clearing.value
    ? paper(state.size)
    : sunflower(state.size)
  note.value = '可撤销上一步，两种尺寸分别保存。'
  finish()
}
function makePattern() {
  finish()
  paint()
  const copy = document.createElement('canvas')
  copy.width = copy.height = state.size
  copy.getContext('2d')!.drawImage(canvas.value!, 0, 0)
  emit('pattern', copy)
}
function download() {
  finish()
  paint()
  const output = document.createElement('canvas')
  output.width = output.height = original.value ? state.size : 512
  const ctx = output.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas.value!, 0, 0, output.width, output.height)
  const a = document.createElement('a')
  a.download = 'ypf-drawing-' + state.size + '.png'
  a.href = output.toDataURL()
  a.click()
}
watch(
  () => props.active,
  (active) => {
    if (!active) finish()
  },
)
onMounted(() => {
  paint()
  window.addEventListener('storage', sync)
  window.addEventListener('keydown', shortcut)
  window.addEventListener('pagehide', finish)
  window.addEventListener('blur', finish)
})
onBeforeUnmount(() => {
  finish()
  cancelAnimationFrame(frame)
  window.removeEventListener('storage', sync)
  window.removeEventListener('keydown', shortcut)
  window.removeEventListener('pagehide', finish)
  window.removeEventListener('blur', finish)
})
</script>
<template>
  <div class="drawing">
    <div class="work">
      <div class="bar-row">
        <button
          v-for="n in [16, 32] as const"
          :key="n"
          :aria-pressed="state.size === n"
          @click="changeSize(n)"
        >
          {{ n }}×{{ n }}
        </button>
        <button
          aria-label="网格"
          title="网格"
          :aria-pressed="state.grid"
          @click="toggleGrid"
        >
          <Grid3x3 :size="17" />
        </button>
        <button
          aria-label="撤销"
          title="撤销 (Ctrl+Z)"
          :disabled="!stack.past.length"
          @click="step()"
        >
          <Undo2 :size="17" />
        </button>
        <button
          aria-label="重做"
          title="重做 (Ctrl+Shift+Z)"
          :disabled="!stack.future.length"
          @click="step(true)"
        >
          <Redo2 :size="17" />
        </button>
      </div>
      <div class="board" :style="{ '--unit': 100 / state.size + '%' }">
        <canvas
          aria-label="像素画板，方向键移动，空格上色"
          ref="canvas"
          tabindex="0"
          width="16"
          height="16"
          @pointerdown="begin"
          @pointermove="move"
          @pointerup="stop"
          @pointercancel="stop"
          @lostpointercapture="stop"
          @keydown="keyPaint"
          @blur="keyboard = false"
          @contextmenu.prevent
        ></canvas>
        <div v-if="state.grid" class="grid"></div>
        <div
          v-if="keyboard"
          class="cursor"
          :style="{
            left: 'calc(var(--unit) * ' + (cursor % state.size) + ')',
            top: 'calc(var(--unit) * ' + Math.floor(cursor / state.size) + ')',
          }"
        ></div>
      </div>
    </div>
    <div class="kit">
      <div class="brushes">
        <button
          v-for="(item, i) in tools"
          :key="item.label"
          :aria-pressed="tool === i"
          @click="chooseTool(i)"
        >
          <component :is="item.icon" :size="18" />{{ item.label }}
        </button>
      </div>
      <div class="swatches">
        <button
          v-for="swatch in colors"
          :key="swatch"
          :aria-label="'颜色 ' + swatch"
          :aria-pressed="state.ink === swatch"
          :style="{ background: swatch }"
          @click="chooseColor(swatch)"
        ></button>
      </div>
      <label class="picker"
        >自选颜色 <code>{{ state.ink }}</code>
        <input
          type="color"
          :value="state.ink"
          @input="chooseColor(($event.target as HTMLInputElement).value)"
        />
      </label>
      <div class="extras">
        <button @click="replace(false)"><Flower2 :size="16" />小花示例</button>
        <button @click="replace(true)" :disabled="empty">
          <Trash2 :size="16" />清空
        </button>
      </div>
      <small role="status">{{
        temporary
          ? '存档失败，请及时下载作品。'
          : note || '两种尺寸分别自动保存。棋盘格代表透明区域。'
      }}</small>
      <div class="export">
        <select aria-label="导出尺寸" v-model="original">
          <option :value="false">512 × 512</option>
          <option :value="true">{{ state.size }} × {{ state.size }}</option>
        </select>
        <button class="btn primary" @click="download" :disabled="empty">
          <Download :size="16" />导出 PNG
        </button>
        <button class="btn pattern" @click="makePattern" :disabled="empty">
          <Grid3x3 :size="16" />用这幅画做拼豆图纸
        </button>
      </div>
    </div>
    <dialog ref="prompt">
      <p>{{ clearing ? '清空当前画布？' : '用小花示例替换当前作品？' }}</p>
      <button class="btn" autofocus @click="prompt?.close()">取消</button>
      <button class="btn primary" @click="apply">
        {{ clearing ? '确认清空' : '替换作品' }}
      </button>
    </dialog>
  </div>
</template>
<style scoped>
.drawing {
  display: grid;
  grid-template-columns: minmax(0, 440px) minmax(222px, 260px);
  justify-content: center;
  align-items: start;
  gap: clamp(12px, 2.4cqw, 20px);
  user-select: none;
  font-size: 14px;
  touch-action: manipulation;
}
.bar-row,
.brushes,
.swatches,
.extras,
.export {
  display: grid;
  gap: 7px;
}
.bar-row {
  grid-template-columns: repeat(2, minmax(0, 1.5fr)) repeat(3, minmax(0, 1fr));
  margin-bottom: 10px;
}
.bar-row button,
.brushes button,
.extras button {
  background: white;
  border: 1px solid #afc0d8;
  border-radius: 8px;
  min-height: 36px;
  font-weight: bold;
}
.drawing button:not(:disabled):hover {
  border-color: #28496a;
}
.bar-row button[aria-pressed='true'],
.brushes button[aria-pressed='true'] {
  border-color: #275998;
  color: #183f72;
  background: #d0ebff;
}
.board {
  position: relative;
  aspect-ratio: 1;
  border: 2px solid #25334b;
  box-shadow: 0 3px #25334b;
  background: repeating-conic-gradient(#fff 0 25%, #e0e6f0 0 50%) 0 0 /
    var(--unit) var(--unit);
}
canvas,
.grid {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
canvas {
  touch-action: none;
  image-rendering: pixelated;
  cursor: crosshair;
  -webkit-touch-callout: none;
}
.grid {
  pointer-events: none;
  background-image:
    linear-gradient(to right, #25355038 1px, transparent 1px),
    linear-gradient(to bottom, #25355038 1px, transparent 1px);
  background-size: var(--unit) var(--unit);
}
.cursor {
  position: absolute;
  width: var(--unit);
  height: var(--unit);
  box-shadow:
    inset 0 0 0 2px #163763,
    0 0 0 1px white;
  pointer-events: none;
}
.kit {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 13px;
}
.brushes,
.extras {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.swatches {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
}
.swatches button {
  height: clamp(28px, 5cqw, 36px);
  border: 1px solid #28395544;
  border-radius: 6px;
}
.swatches button[aria-pressed='true'] {
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 4px #25334b;
  z-index: 1;
}
.picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}
input[type='color'] {
  height: 34px;
  width: 62px;
  padding: 1px;
  cursor: pointer;
}
.export {
  grid-template-columns: 1fr 1.15fr;
}
.pattern {
  grid-column: 1/-1;
  background: #ffedab;
}
.export button,
select {
  padding: 7px 4px;
  font-size: 13px;
  gap: 4px;
}
small {
  font-size: 13px;
  color: #425675;
  line-height: 1.55;
}
dialog {
  max-width: 90%;
  padding: 20px;
  border: 2px solid #25334b;
  border-radius: 12px;
  box-shadow: 0 4px #25334b;
  color: inherit;
}
dialog::backdrop {
  background: #122c4f66;
}
dialog button + button {
  margin-left: 12px;
}
@container (max-width:626px) {
  .drawing {
    grid-template-columns: minmax(0, 440px);
    gap: 16px;
  }
  .kit {
    grid-template-columns: 110px minmax(0, 1fr);
    gap: 10px;
  }
  .brushes,
  .swatches,
  small,
  .export {
    grid-column: 1 / -1;
  }
  .picker code {
    display: none;
  }
  .picker input {
    width: 48px;
  }
  .extras button {
    font-size: 13px;
    gap: 3px;
  }
  .brushes {
    grid-template-columns: repeat(4, 1fr);
  }
  .brushes button {
    gap: 3px;
    font-size: 13px;
  }
  .swatches {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .swatches button {
    height: clamp(29px, 9cqw, 38px);
  }
  small {
    font-size: 12px;
  }
}
</style>
