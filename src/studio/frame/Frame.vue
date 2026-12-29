<script setup lang="ts">
import {
  onMounted,
  onBeforeUnmount,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { decals, papers, seaside } from './art'

const props = defineProps<{ active: boolean }>()
const sample = seaside()
const source = shallowRef(sample)
const preview = ref<HTMLCanvasElement>()
const input = ref<HTMLInputElement>()
const busy = ref(false)
const status = ref('')
const defaults = '海风吹过的下午'
const text = ref(defaults)
const date = ref(false)
const theme = ref(0)
const sticker = ref(1)
const side = 1080
const crop = reactive({ x: 0, y: 0, zoom: 1, turn: 0, fit: false })
let ticket = 0,
  frame = 0
let drag: { id: number; x: number; y: number } | undefined
function center() {
  crop.x = crop.y = 0
  crop.zoom = 1
}
function fit() {
  crop.fit = !crop.fit
  center()
}
function rotate() {
  crop.turn = (crop.turn + 1) % 4
  center()
}
function bounds() {
  const image = source.value
  const scale =
    (side * crop.zoom) /
    (crop.fit
      ? Math.max(image.width, image.height)
      : Math.min(image.width, image.height))
  const w = (crop.turn % 2 ? image.height : image.width) * scale
  const h = (crop.turn % 2 ? image.width : image.height) * scale
  return { scale, dx: Math.abs(w - side) / 2, dy: Math.abs(h - side) / 2 }
}
function pan(dx: number, dy: number) {
  const limit = bounds()
  crop.x = Math.max(-limit.dx, Math.min(limit.dx, crop.x + dx))
  crop.y = Math.max(-limit.dy, Math.min(limit.dy, crop.y + dy))
}
function begin(e: PointerEvent) {
  if (!props.active || !e.isPrimary || e.button !== 0) return
  preview.value?.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
}
function move(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  const ratio = 1200 / preview.value!.getBoundingClientRect().width
  pan((e.clientX - drag.x) * ratio, (e.clientY - drag.y) * ratio)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
}
function nudge(e: KeyboardEvent) {
  const dir = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  }[e.key]
  if (!dir) return
  e.preventDefault()
  pan(dir[0] * 12, dir[1] * 12)
}

function paint() {
  const c = preview.value
  if (!c) return
  const ctx = c.getContext('2d')!
  const [, paper, ink] = papers[theme.value]
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = ink + '1a'
  ctx.fillRect(56, 60, 1088, 1088)
  ctx.fillStyle = paper
  ctx.fillRect(60, 64, side, side)
  ctx.save()
  ctx.beginPath()
  ctx.rect(60, 64, side, side)
  ctx.clip()
  ctx.translate(600 + crop.x, 604 + crop.y)
  ctx.rotate((crop.turn * Math.PI) / 2)
  ctx.imageSmoothingEnabled = source.value !== sample
  const { scale } = bounds()
  const photo = source.value
  ctx.drawImage(
    photo,
    (-photo.width * scale) / 2,
    (-photo.height * scale) / 2,
    photo.width * scale,
    photo.height * scale,
  )
  ctx.restore()

  const deco = decals[sticker.value]
  ctx.imageSmoothingEnabled = false
  if (deco.main && deco.small) {
    ctx.drawImage(deco.main, 6, 6, 204, 204)
    ctx.drawImage(deco.small, 1018, 1032, 156, 156)
    // A small matching strip of washi tape on the opposite corner.
    ctx.save()
    ctx.translate(985, 64)
    ctx.rotate(0.1)
    ctx.fillStyle = ink + '32'
    ctx.fillRect(-94, -29, 188, 58)
    ctx.fillStyle = paper + 'af'
    for (let i = -82; i < 92; i += 31) ctx.fillRect(i, -29, 12, 58)
    ctx.restore()
  }
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const title = text.value.trim()
  if (title) {
    ctx.font = 'bold 64px "KaiTi", "Microsoft YaHei", sans-serif'
    const size = Math.min(
      64,
      Math.floor((64 * 1030) / ctx.measureText(title).width),
    )
    ctx.font = 'bold ' + size + 'px "KaiTi", "Microsoft YaHei", sans-serif'
    ctx.fillText(title, 600, date.value ? 1254 : 1290, 1040)
  }
  if (date.value) {
    ctx.font = 'bold 38px monospace'
    const stamp = new Date().toLocaleDateString('sv-SE').replaceAll('-', ' . ')
    ctx.fillText(stamp, 600, title ? 1342 : 1290)
  }
}
function redraw() {
  if (!props.active) return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(paint)
}
watch(
  () => crop.zoom,
  () => pan(0, 0),
)
watch([source, text, date, theme, sticker, crop], redraw)
watch(
  () => props.active,
  (active) => {
    drag = undefined
    if (active) redraw()
    else cancelAnimationFrame(frame)
  },
)
onMounted(paint)
onBeforeUnmount(() => {
  ++ticket
  cancelAnimationFrame(frame)
})
function replace(next: HTMLCanvasElement) {
  source.value = next
  crop.turn = 0
  crop.fit = false
  center()
  status.value = ''
  if (text.value === defaults || !text.value)
    text.value = next === sample ? defaults : ''
}
function reset() {
  ++ticket
  busy.value = false
  replace(sample)
}
async function openFile(file?: File) {
  if (!file || !props.active) return
  if (
    !['image/jpeg', 'image/webp', 'image/png'].includes(file.type) ||
    file.size > 20 * 1024 * 1024
  ) {
    status.value = '请选择 20 MB 内的 JPG、PNG 或 WebP。'
    return
  }
  const own = ++ticket
  busy.value = true
  let img: ImageBitmap | undefined
  try {
    img = await createImageBitmap(file)
    if (own !== ticket) return
    // Bound the editable copy and release the full-size decoder bitmap.
    const photo = document.createElement('canvas')
    const scale = Math.min(1, 3840 / Math.max(img.width, img.height))
    photo.width = Math.max(1, Math.round(img.width * scale))
    photo.height = Math.max(1, Math.round(img.height * scale))
    photo.getContext('2d')!.drawImage(img, 0, 0, photo.width, photo.height)
    replace(photo)
  } catch {
    if (own === ticket) status.value = '图片读取失败，换一张试试。'
  } finally {
    img?.close()
    if (own === ticket) busy.value = false
  }
}
function select() {
  openFile(input.value?.files?.[0])
  input.value!.value = ''
}
function save() {
  paint()
  const own = ticket
  preview.value?.toBlob((blob) => {
    if (own !== ticket) return
    if (!blob) {
      status.value = '导出失败，请重试。'
      return
    }
    const link = document.createElement('a')
    link.download = 'ypf-instant.png'
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 3000)
  }, 'image/png')
}
</script>
<template>
  <div
    class="instant"
    @dragover.prevent.stop
    @drop.prevent.stop="openFile($event.dataTransfer?.files[0])"
  >
    <div class="layout">
      <div class="mat">
        <canvas
          ref="preview"
          width="1200"
          height="1440"
          tabindex="0"
          aria-label="相纸预览，拖动或按方向键调整照片位置"
          @pointerdown="begin"
          @pointermove="move"
          @lostpointercapture="drag = undefined"
          @keydown="nudge"
        />
        <small>拖动照片调位置 · 方向键微调</small>
      </div>
      <div class="desk">
        <div class="choose">
          <input
            ref="input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            @change="select"
          />
          <button class="btn" :disabled="busy" @click="input?.click()">
            {{ busy ? '读取中…' : '选择本机照片' }}
          </button>
          <button class="btn" @click="reset">示例</button>
        </div>
        <div class="zoom">
          <label
            >缩放<input
              type="range"
              v-model.number="crop.zoom"
              min="1"
              max="3"
              step=".01"
          /></label>
          <span>{{ Math.round(crop.zoom * 100) }}%</span>
        </div>
        <div class="adjust">
          <button :aria-pressed="crop.fit" @click="fit">
            {{ crop.fit ? '铺满相框' : '保留全图' }}
          </button>
          <button @click="rotate">旋转 90°</button>
          <button @click="center">居中复位</button>
        </div>
        <div class="swatch-set papers" role="group" aria-label="相纸颜色">
          <b>相纸</b>
          <button
            v-for="([name, paper], i) in papers"
            :key="name"
            :title="name"
            :aria-label="name"
            :aria-pressed="theme === i"
            @click="theme = i"
          >
            <span :style="{ background: paper, color: papers[i][2] }">{{
              theme === i ? '✓' : ''
            }}</span>
          </button>
        </div>
        <div class="swatch-set decals" role="group" aria-label="角落贴纸">
          <b>贴纸</b>
          <button
            v-for="(d, i) in decals"
            :key="d.label"
            :title="d.label"
            :aria-label="d.label"
            :aria-pressed="sticker === i"
            @click="sticker = i"
          >
            <img v-if="d.icon" :src="d.icon" alt="" /><span v-else>无</span>
          </button>
        </div>
        <label class="caption"
          ><b>题字</b
          ><input
            v-model="text"
            type="text"
            maxlength="24"
            placeholder="写一行小字，也可以留白"
        /></label>
        <label class="date"
          ><input v-model="date" type="checkbox" />印上今天的日期</label
        >
        <button class="btn primary save" :disabled="busy" @click="save">
          下载 PNG · 1200 × 1440
        </button>
        <small role="status" :class="{ warning: status }">{{
          status || '照片仅在本机处理，不会上传。'
        }}</small>
      </div>
    </div>
  </div>
</template>
<style scoped>
.instant {
  container-type: inline-size;
}
.layout {
  display: grid;
  grid-template-columns: 1.13fr 1fr;
  gap: clamp(14px, 3cqw, 24px);
  font-size: 14px;
}
.mat {
  background-color: #e4edf9;
  background-image:
    linear-gradient(90deg, #ffffff52 50%, transparent 50%),
    linear-gradient(0deg, #ffffff52 50%, transparent 50%);
  background-size: 28px 28px;
  border: 1px solid #b4c9e6;
  border-radius: 12px;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 14px;
  padding: 18px 14px 12px;
}
canvas {
  display: block;
  width: min(100%, 324px);
  height: auto;
  touch-action: none;
  cursor: grab;
  box-shadow:
    0 6px 12px #20396a2b,
    0 1px 3px #1624414d;
}
canvas:active {
  cursor: grabbing;
}
canvas:focus-visible {
  outline: 3px solid #3968b0;
}
.desk {
  min-width: 0;
  display: grid;
  align-content: center;
  gap: 11px;
}
.choose,
.zoom,
.adjust,
.swatch-set,
.caption,
label {
  display: flex;
  align-items: center;
  gap: 7px;
}
.btn {
  font-size: 14px;
  min-height: 39px;
}
.choose button:first-of-type,
.adjust button,
.zoom label,
.swatch-set button {
  flex: 1;
}
.zoom label {
  font-weight: bold;
  white-space: nowrap;
}
.zoom input,
.caption input {
  min-width: 0;
  flex: 1;
}
.zoom input {
  padding: 0;
  accent-color: #426bb3;
}
.zoom span {
  min-width: 40px;
  text-align: right;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.adjust button,
.decals button {
  min-height: 35px;
  border: 1px solid #b5c5df;
  background: white;
  border-radius: 7px;
  font-size: 13px;
}
.adjust button:hover,
.decals button:hover,
.decals button[aria-pressed='true'] {
  background: #e2eeff;
  border-color: #4466a5;
}
.swatch-set {
  gap: 4px;
}
.swatch-set b {
  margin-right: 4px;
}
.swatch-set button {
  min-width: 0;
  height: 38px;
}
.papers span {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid #0002;
  font-weight: 800;
}
.papers [aria-pressed='true'] span {
  outline: 2px solid #24345a;
  outline-offset: 2px;
}
.decals img {
  image-rendering: pixelated;
  width: 32px;
}
.caption input {
  font-size: 14px;
}
.date {
  font-size: 13px;
  cursor: pointer;
}
.date input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: #426bb3;
}
small {
  font-size: 12px;
  color: #485979;
  text-align: center;
}
.warning {
  color: #b22835;
}
@container (max-width:590px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
    max-width: 390px;
    margin: auto;
  }
  .mat {
    padding: 10px;
    gap: 8px;
  }
  canvas {
    max-width: 219px;
  }
  .desk {
    gap: 9px;
  }
  .btn {
    min-height: 40px;
  }
}
</style>
