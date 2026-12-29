<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  onDeactivated,
  ref,
  watch,
} from 'vue'
import {
  Brush,
  Eraser,
  PaintBucket,
  Pipette,
  Hand,
  Minus,
  Square,
  Circle,
  MoveUpRight,
  Type,
  Undo2,
  Redo2,
  FilePlus2,
  ImagePlus,
  Download,
  ZoomIn,
  ZoomOut,
} from 'lucide-vue-next'
import { dimensions, inspect, read } from '../../studio/compress/image'
import { Paper, type Point } from './paper'

const props = defineProps<{ active: boolean }>()
const tools = [
  ['brush', '画笔', Brush],
  ['eraser', '橡皮', Eraser],
  ['fill', '填充', PaintBucket],
  ['pick', '取色', Pipette],
  ['line', '直线', Minus],
  ['rect', '矩形', Square],
  ['ellipse', '椭圆', Circle],
  ['arrow', '箭头', MoveUpRight],
  ['text', '文字', Type],
  ['pan', '移动', Hand],
] as const
const palette = [
  '#263753',
  '#64778f',
  '#eeeeee',
  '#ffffff',
  '#e24148',
  '#f58a38',
  '#facc3b',
  '#51a776',
  '#119eac',
  '#306adc',
  '#8b5ed3',
  '#ed70a9',
]
const tool = ref<(typeof tools)[number][0]>('brush')
const color = ref('#263753'),
  width = ref(7),
  size = ref(48),
  text = ref(''),
  solid = ref(false),
  circle = ref(false)
const canvas = ref<HTMLCanvasElement>(),
  stage = ref<HTMLElement>(),
  file = ref<HTMLInputElement>(),
  label = ref<HTMLInputElement>()
const w = ref(1200),
  h = ref(640),
  zoom = ref(1)
const undoable = ref(false),
  redoable = ref(false),
  photo = ref(false),
  loading = ref(false)
const prompt = ref<'new' | 'open'>()
const note = ref('')
const tip = computed(() => {
  switch (tool.value) {
    case 'ellipse':
      return circle.value
        ? '从圆心按住拖到边缘，松手画正圆。'
        : '按住拖动画椭圆，也可以勾选正圆。'
    case 'pan':
      return zoom.value === 1
        ? '放大画面后，拖动查看细节。'
        : '拖动画面，切换工具继续画。'
    case 'text':
      return '先输入文字，再按住画布拖动到合适的位置。'
    case 'pick':
      return '点一下想用的颜色，取色后回到画笔。'
    case 'eraser':
      return '擦掉画笔和标注，保留原图。'
    case 'fill':
      return '点一下，填满相连的同色区域。'
    case 'brush':
      return '按住画画，也可以打开本机图片做标注。'
    default:
      return '按住拖动，松手画好。'
  }
})
let paper: Paper
let pointer = -1
let origin: Point
let panning = false
function select(id: typeof tool.value) {
  tool.value = id
  note.value = ''
}
function update() {
  undoable.value = paper.past.length > 0
  redoable.value = paper.future.length > 0
}
function reset(image?: HTMLImageElement) {
  const [a, b] = image ? dimensions(image, 2048) : [1200, 640]
  const next = new Paper(canvas.value!, a, b, image)
  paper = next
  w.value = a
  h.value = b
  tool.value = 'brush'
  photo.value = !!image
  zoom.value = 1
  update()
  note.value =
    image && (a !== image.naturalWidth || b !== image.naturalHeight)
      ? '已等比缩小，最长边为 2048 像素。'
      : ''
}
onMounted(() => reset())
function choose(action: 'new' | 'open') {
  if (loading.value || pointer !== -1) return
  if (photo.value || undoable.value || redoable.value) prompt.value = action
  else execute(action)
}
function execute(action: 'new' | 'open') {
  prompt.value = undefined
  if (action === 'new') reset()
  else file.value?.click()
}
async function load() {
  const choice = file.value?.files?.[0]
  if (!choice || loading.value) return
  file.value!.value = ''
  loading.value = true
  let source: ReturnType<typeof read> | undefined
  try {
    await inspect(choice)
    source = read(choice)
    await source.loaded
    if (canvas.value) reset(source.image)
  } catch (e) {
    note.value = e instanceof Error ? e.message : '图片读取失败，请重试。'
  } finally {
    source?.close()
    loading.value = false
  }
}
function save() {
  if (pointer !== -1) return
  canvas.value?.toBlob((blob) => {
    if (!blob) {
      note.value = '导出失败，请再试一次。'
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '经典画图.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }, 'image/png')
}
function point(e: PointerEvent): Point {
  const r = canvas.value!.getBoundingClientRect()
  return {
    x: ((e.clientX - r.left) * w.value) / r.width,
    y: ((e.clientY - r.top) * h.value) / r.height,
  }
}
function down(e: PointerEvent) {
  if (pointer !== -1 || e.button !== 0 || loading.value || prompt.value) return
  note.value = ''
  if (tool.value === 'text' && !text.value.trim()) {
    label.value?.focus()
    note.value = '先写点文字吧。'
    return
  }
  canvas.value!.focus({ preventScroll: true })
  const at = point(e)
  if (tool.value === 'pick') {
    color.value = paper.sample(at)
    tool.value = 'brush'
    return
  }
  if (tool.value === 'fill') {
    paper.fill(at, color.value)
    update()
    return
  }
  canvas.value!.setPointerCapture(e.pointerId)
  pointer = e.pointerId
  panning = tool.value === 'pan'
  if (panning) {
    origin = {
      x: e.clientX + stage.value!.scrollLeft,
      y: e.clientY + stage.value!.scrollTop,
    }
    return
  }
  paper.begin(at, {
    tool: tool.value,
    color: color.value,
    weight: width.value,
    size: size.value,
    text: text.value.trim(),
    solid: solid.value,
    circle: circle.value,
  })
}
function move(e: PointerEvent) {
  if (e.pointerId !== pointer) return
  if (panning) stage.value!.scrollTo(origin.x - e.clientX, origin.y - e.clientY)
  else paper.draw(point(e))
}
function finish(e?: PointerEvent) {
  if (pointer === -1 || (e && pointer !== e.pointerId)) return
  if (e?.type === 'pointerup') move(e)
  pointer = -1
  if (!panning) {
    paper.commit()
    update()
  }
}
function step(redo = false) {
  if (loading.value || prompt.value) return
  finish()
  note.value = ''
  paper.step(redo)
  update()
}
function keys(e: KeyboardEvent) {
  if (
    !props.active ||
    e.defaultPrevented ||
    e.target instanceof HTMLInputElement
  )
    return
  if (e.key === 'Escape') prompt.value = undefined
  if (!(e.ctrlKey || e.metaKey)) return
  const key = e.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  e.preventDefault()
  step(e.shiftKey || key === 'y')
}
watch(
  () => props.active,
  (v) => {
    if (!v) finish()
  },
)
watch(zoom, async (value) => {
  const box = stage.value
  if (!box || value === 1) return
  const x = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth
  const y = (box.scrollTop + box.clientHeight / 2) / box.scrollHeight
  await nextTick()
  box.scrollTo(
    x * box.scrollWidth - box.clientWidth / 2,
    y * box.scrollHeight - box.clientHeight / 2,
  )
})
onDeactivated(() => finish())
onBeforeUnmount(() => finish())
</script>
<template>
  <div class="paint-tool" @keydown="keys">
    <input
      ref="file"
      type="file"
      hidden
      accept="image/png,image/jpeg,image/webp"
      @change="load"
    />
    <div v-if="prompt" class="confirm" role="alert">
      <span
        >{{
          prompt === 'new' ? '清空画布' : '打开新图'
        }}将替换当前画面和撤销记录，未导出的内容会丢失。</span
      >
      <button @click="prompt = undefined">取消</button>
      <button class="accept" @click="execute(prompt)">
        确认{{ prompt === 'new' ? '清空' : '打开' }}
      </button>
    </div>
    <div v-else class="actions">
      <button class="open" :disabled="loading" @click="choose('open')">
        <ImagePlus />打开图片
      </button>
      <button
        class="clear"
        :disabled="loading"
        @click="choose('new')"
        title="清空画布"
        aria-label="清空画布"
      >
        <FilePlus2 /><span>清空</span>
      </button>
      <button
        class="undo"
        @click="step()"
        title="撤销 Ctrl+Z"
        aria-label="撤销"
        :disabled="!undoable || loading"
      >
        <Undo2 />
      </button>
      <button
        class="redo"
        @click="step(true)"
        title="重做 Ctrl+Y"
        aria-label="重做"
        :disabled="!redoable || loading"
      >
        <Redo2 />
      </button>
      <button
        class="save"
        :disabled="loading"
        @click="save"
        aria-label="导出 PNG"
      >
        <Download /><span>导出</span>PNG
      </button>
    </div>
    <div class="tools" role="group" aria-label="绘图工具">
      <button
        v-for="[id, name, icon] in tools"
        :key="id"
        :aria-pressed="tool === id"
        :data-tool="id"
        :title="name"
        @click="select(id)"
      >
        <component :is="icon" />{{ name }}
      </button>
    </div>
    <div class="options">
      <div class="colors">
        <input
          type="color"
          aria-label="自选颜色"
          title="自选颜色"
          v-model="color"
        />
        <button
          v-for="c in palette"
          :key="c"
          :style="{ background: c }"
          :aria-label="'颜色 ' + c"
          :aria-pressed="color === c"
          @click="color = c"
        ></button>
      </div>
      <label v-if="tool === 'text'"
        >字号<input
          type="range"
          min="10"
          max="160"
          v-model.number="size"
        /><b>{{ size }}</b></label
      >
      <label v-else
        >粗细<input type="range" min="1" max="80" v-model.number="width" /><b>{{
          width
        }}</b></label
      >
      <label class="solid" v-if="tool === 'rect' || tool === 'ellipse'"
        ><input v-model="solid" type="checkbox" />实心</label
      >
      <label class="solid" v-if="tool === 'ellipse'">
        <input v-model="circle" type="checkbox" />正圆
      </label>
    </div>
    <input
      v-if="tool === 'text'"
      ref="label"
      type="text"
      maxlength="60"
      aria-label="标注文字"
      placeholder="输入文字，再点画布放置"
      v-model="text"
    />
    <div class="stage" ref="stage">
      <div
        class="sheet"
        :style="{ width: zoom * 100 + '%', height: zoom * 100 + '%' }"
      >
        <canvas
          ref="canvas"
          :style="{ '--ratio': w / h }"
          aria-label="绘图画布"
          tabindex="0"
          :class="tool"
          @pointerdown="down"
          @pointermove="move"
          @pointerup="finish"
          @pointercancel="finish"
          @lostpointercapture="finish"
          @contextmenu.prevent
        />
      </div>
    </div>
    <div class="status">
      <span>{{ w }} × {{ h }}</span>
      <button
        title="缩小"
        aria-label="缩小"
        :disabled="zoom === 1"
        @click="zoom /= 2"
      >
        <ZoomOut />
      </button>
      <button title="适应窗口" @click="zoom = 1">
        {{ zoom === 1 ? '适应' : zoom + ' 倍' }}
      </button>
      <button
        title="放大"
        aria-label="放大"
        :disabled="zoom === 8"
        @click="zoom *= 2"
      >
        <ZoomIn />
      </button>
    </div>
    <small role="status">{{ loading ? '正在读取图片…' : note || tip }}</small>
    <small>仅在本机处理，关闭工具箱前请导出 PNG。</small>
  </div>
</template>
<style scoped>
.paint-tool {
  container-type: inline-size;
  font-size: 14px;
  color: #27384f;
}
.actions,
.confirm,
.options,
.colors,
.status,
label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.actions,
.options,
.confirm {
  flex-wrap: wrap;
}
button {
  background: white;
  min-width: 35px;
  height: 35px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid #b1c2d6;
  gap: 5px;
  font-size: 14px;
  font-weight: 600;
}
button svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}
button:hover:enabled {
  border-color: #3b7397;
  background: #e4f3ff;
}
.open {
  background: #d4efeb;
}
.save {
  margin-left: auto;
  border: 1.6px solid #253a53;
  box-shadow: 0 2px #253a53;
  background: #ffdf8d;
}
.confirm {
  background: #ffedc7;
  padding: 6px;
  border-radius: 8px;
  color: #753934;
  font-size: 13px;
  justify-content: flex-end;
}
.confirm span {
  flex: 1 0 170px;
}
.accept {
  background: #ffcbab;
  border-color: #985847;
}
.tools {
  margin: 11px 0 7px;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  padding: 5px;
  background: #e1eaf6;
  border: 1px solid #c4d2e6;
  border-radius: 11px;
}
.tools button {
  background: none;
  padding: 0;
  font-size: 13px;
  border-color: transparent;
}
.tools button:hover {
  background: #fff;
}
.tools button[aria-pressed='true'] {
  background: #345680;
  color: white;
  box-shadow: 0 2px #203751;
}
.options {
  gap: 7px 12px;
  margin-bottom: 8px;
}
.colors {
  gap: 5px;
}
input[type='color'] {
  height: 34px;
  width: 40px;
  padding: 2px;
  cursor: pointer;
}
.colors button {
  border-radius: 50%;
  min-width: 21px;
  width: clamp(21px, 3.2cqw, 26px);
  height: clamp(21px, 3.2cqw, 26px);
  padding: 0;
  border: 1px solid #19294542;
}
.colors button[aria-pressed='true'],
.colors button:hover {
  box-shadow:
    0 0 0 2px white,
    0 0 0 4px #42699b;
}
label {
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
label:not(.solid) {
  flex: 1;
  min-width: 150px;
  justify-content: flex-end;
}
input[type='range'] {
  max-width: 170px;
  min-width: 0;
  flex: 1;
  padding: 0;
  margin: 0;
  cursor: pointer;
}
input[type='checkbox'] {
  width: 17px;
  height: 17px;
}
input {
  accent-color: #335880;
}
input[type='text'] {
  font-size: 16px;
  padding: 6px 9px;
  margin-bottom: 8px;
}
label b {
  text-align: center;
  min-width: 34px;
  border-radius: 6px;
  padding: 3px;
  background: #e4ecf8;
}
.stage {
  background:
    radial-gradient(#becbdb 1px, transparent 1px) 0 0/9px 9px,
    #deebf7;
  border: 1px solid #aebed3;
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: 10px;
  height: clamp(180px, min(47cqw, 43vh), 364px);
}
.sheet {
  display: grid;
  place-items: center;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  container-type: size;
}
canvas {
  display: block;
  width: min(calc(100cqw - 18px), calc((100cqh - 18px) * var(--ratio)));
  height: auto;
  background: repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 16px 16px;
  touch-action: none;
  cursor: crosshair;
  box-shadow: 0 1px 5px #1c385643;
  user-select: none;
  -webkit-touch-callout: none;
}
canvas.pan {
  cursor: grab;
}
canvas.pan:active {
  cursor: grabbing;
}
canvas.text {
  cursor: text;
}
canvas:focus-visible {
  outline: 2px solid #db9037;
}
.status {
  margin: 5px 0 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.status span {
  margin-right: auto;
}
.status button {
  font-size: 12px;
  padding: 0 5px;
  height: 30px;
  background: none;
  border-color: transparent;
}
small {
  font-size: 12px;
  line-height: 1.6;
  display: block;
  color: #4a6078;
}
small[role='status'] {
  font-size: 13px;
  color: #234669;
}
@container (max-width:680px) {
  .tools {
    grid-template-columns: repeat(5, 1fr);
  }
  .colors {
    flex: 1 0 100%;
    justify-content: space-between;
  }
  .colors button {
    width: clamp(21px, 6cqw, 29px);
    height: clamp(21px, 6cqw, 29px);
  }
  label:not(.solid) {
    justify-content: start;
  }
  input[type='range'] {
    max-width: none;
  }
}
@container (max-width:420px) {
  .tools button {
    flex-direction: column;
    gap: 0;
    height: 43px;
    font-size: 12px;
  }
  .actions {
    gap: 4px;
    justify-content: space-between;
  }
  .actions button {
    padding: 0 5px;
    font-size: 12px;
    gap: 3px;
    min-width: 31px;
    height: 37px;
  }
  .actions span {
    display: none;
  }
  .colors {
    gap: 4px;
  }
  .colors button {
    min-width: 17px;
    width: 6.5cqw;
    height: 6.5cqw;
  }
  input[type='color'] {
    width: 30px;
    height: 30px;
  }
  .save {
    margin-left: 0;
  }
  .options {
    gap: 6px;
  }
  .tools {
    margin-top: 8px;
  }
}
@container (max-width:335px) {
  .colors button:nth-last-child(2),
  .colors button:nth-child(3),
  .colors button:nth-child(4) {
    display: none;
  }
  .colors button {
    width: 7.5cqw;
    height: 7.5cqw;
  }
}
</style>
