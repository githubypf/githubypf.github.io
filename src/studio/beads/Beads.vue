<script setup lang="ts">
import { computed, ref, shallowRef, watch, onUnmounted } from 'vue'
import {
  ImagePlus,
  Download,
  ZoomIn,
  ZoomOut,
  Grid2X2,
  Bean,
} from 'lucide-vue-next'
import { generate, sample } from './pattern'
import { makePNG, preview } from './chart'

const props = defineProps<{ active: boolean }>()
const picker = ref<HTMLInputElement>()
const canvas = ref<HTMLCanvasElement>()
const source = shallowRef(sample())
const origin = ref<'草莓兔' | '本机图片' | '手绘作品'>('草莓兔')
const size = ref(24),
  limit = ref(8),
  focus = ref(-1)
const chart = ref(true),
  zoom = ref(false)
const reading = ref(false),
  saving = ref(false),
  error = ref('')
const busy = computed(() => reading.value || saving.value)
const pattern = computed(() =>
  generate(source.value, size.value, limit.value, origin.value === '本机图片'),
)
let sequence = 0,
  frame = 0
watch([size, limit, source], () => {
  focus.value = -1
  error.value = ''
})
watch(
  [() => props.active, canvas, pattern, chart, focus],
  () => {
    cancelAnimationFrame(frame)
    if (!props.active || !canvas.value) return
    frame = requestAnimationFrame(() => {
      if (canvas.value)
        preview(canvas.value, pattern.value, chart.value, focus.value)
    })
  },
  { flush: 'post', immediate: true },
)

function reset() {
  source.value = sample()
  size.value = 24
  limit.value = 8
  origin.value = '草莓兔'
  zoom.value = false
  chart.value = true
  error.value = ''
}
function fromDrawing(drawing: HTMLCanvasElement) {
  sequence++
  reading.value = false
  saving.value = false
  error.value = ''
  const copy = document.createElement('canvas')
  copy.width = drawing.width
  copy.height = drawing.height
  copy.getContext('2d')!.drawImage(drawing, 0, 0)
  source.value = copy
  origin.value = '手绘作品'
  size.value = Math.max(copy.width, copy.height)
  limit.value = 24
  chart.value = true
  zoom.value = false
  return pattern.value.total > 0
}
defineExpose({ fromDrawing })

async function load(file?: File) {
  if (!file || busy.value) return
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
    file.size > 15 * 1024 * 1024
  ) {
    error.value = '请选择 15 MB 以内的 PNG、JPG 或 WebP 图片。'
    return
  }
  const task = ++sequence
  reading.value = true
  error.value = ''
  let image: ImageBitmap | undefined
  try {
    image = await createImageBitmap(file)
    if (task !== sequence) return
    const original = document.createElement('canvas')
    const scale = Math.min(1, 1024 / Math.max(image.width, image.height))
    original.width = Math.max(1, Math.round(image.width * scale))
    original.height = Math.max(1, Math.round(image.height * scale))
    original
      .getContext('2d')!
      .drawImage(image, 0, 0, original.width, original.height)
    source.value = original
    origin.value = '本机图片'
    zoom.value = false
  } catch {
    if (task === sequence) error.value = '图片读取失败，换一张试试。'
  } finally {
    image?.close()
    if (task === sequence) reading.value = false
  }
}
function select(e: Event) {
  const input = e.target as HTMLInputElement
  load(input.files?.[0])
  input.value = ''
}
function highlight(index: number) {
  focus.value = index === focus.value ? -1 : index
}
function locate(e: MouseEvent) {
  const c = canvas.value
  if (!c) return
  const p = pattern.value,
    box = c.getBoundingClientRect()
  const margin = chart.value ? 1 : 0
  const x =
    Math.floor(((e.clientX - box.left) / box.width) * (p.cols + 2 * margin)) -
    margin
  const y =
    Math.floor(((e.clientY - box.top) / box.height) * (p.rows + 2 * margin)) -
    margin
  highlight(
    x < 0 || y < 0 || x >= p.cols || y >= p.rows ? -1 : p.cells[y * p.cols + x],
  )
}
async function download() {
  const p = pattern.value
  if (!p.total || busy.value) return
  saving.value = true
  error.value = ''
  const task = ++sequence
  try {
    const blob = await makePNG(p)
    if (task !== sequence) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `ypf-beads-${p.cols}x${p.rows}.png`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 8000)
  } catch {
    if (task === sequence) error.value = '导出失败，请稍后再试。'
  } finally {
    if (task === sequence) saving.value = false
  }
}
onUnmounted(() => {
  sequence++
  cancelAnimationFrame(frame)
})
</script>
<template>
  <div
    class="beads"
    @dragover.stop.prevent
    @drop.stop.prevent="load($event.dataTransfer?.files[0])"
  >
    <header>
      <button class="btn" :disabled="busy" @click="picker?.click()">
        <ImagePlus :size="16" />选择图片
      </button>
      <input
        ref="picker"
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        @change="select"
      />
      <button class="btn" :disabled="busy" @click="reset">示例</button>
      <small>{{ origin }} · 仅在本地处理</small>
      <button
        class="btn primary"
        :disabled="busy || !pattern.total"
        @click="download"
      >
        <Download :size="16" />{{ saving ? '导出中…' : '导出 PNG' }}
      </button>
    </header>
    <p v-if="error || !pattern.total" role="alert">
      {{
        error ||
        (origin === '手绘作品'
          ? '画板还是空的，先画几格再来吧。'
          : '图案里没有可用的颜色，请换张图片或调大格数。')
      }}
    </p>
    <div class="workspace">
      <section>
        <div class="view">
          <button :aria-pressed="chart" @click="chart = true">
            <Grid2X2 :size="14" />编号图
          </button>
          <button :aria-pressed="!chart" @click="chart = false">
            <Bean :size="14" />成品
          </button>
          <button :aria-pressed="zoom" @click="zoom = !zoom">
            <component :is="zoom ? ZoomOut : ZoomIn" :size="15" />{{
              zoom ? '适应' : '放大'
            }}
          </button>
        </div>
        <div class="paper" :class="{ zoom }">
          <canvas
            ref="canvas"
            :style="
              zoom
                ? { width: (pattern.cols + (chart ? 2 : 0)) * 30 + 'px' }
                : undefined
            "
            @click="locate"
            :aria-label="`${pattern.cols} 列 ${pattern.rows} 行，${pattern.colors.length} 色拼豆图`"
          />
        </div>
        <div class="details">
          <b>{{ pattern.cols }} × {{ pattern.rows }} 格</b>
          <span
            >{{ pattern.colors.length }} 色 · 共 {{ pattern.total }} 颗</span
          >
        </div>
      </section>
      <aside>
        <label
          >长边<input
            v-model.number="size"
            aria-label="长边格数"
            type="range"
            min="12"
            max="64"
          /><b>{{ size }} 格</b></label
        >
        <label
          >限色<input
            v-model.number="limit"
            aria-label="颜色上限"
            type="range"
            min="4"
            max="24"
          /><b>{{ limit }} 色</b></label
        >
        <div class="heading">
          <b>色卡与用量</b
          ><button v-if="focus >= 0" @click="focus = -1">显示全部</button
          ><small v-else>点色卡定位</small>
        </div>
        <div class="legend">
          <button
            v-for="({ hex, count, ink }, i) in pattern.colors"
            :key="hex"
            :aria-pressed="focus === i"
            @click="highlight(i)"
          >
            <i :style="{ background: hex, color: ink }">{{ i + 1 }}</i><code>{{
              hex
            }}</code
            ><b>{{ count }} 颗</b>
          </button>
        </div>
        <small
          >每 5 格一条粗线，空白处不放豆。<br />导出完整 A4
          编号图，色值仅供参考。</small
        >
      </aside>
    </div>
  </div>
</template>
<style scoped>
.beads {
  container-type: inline-size;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
header,
.view,
.details,
label,
.heading {
  display: flex;
  align-items: center;
  gap: 8px;
}
header {
  margin-bottom: 13px;
}
.btn {
  padding: 7px 12px;
}
.primary,
.view button:last-child {
  margin-left: auto;
}
small {
  font-size: 12px;
  color: #51607b;
}
p {
  margin: 0 0 8px;
  color: #a23833;
  font-size: 13px;
}
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 235px;
  gap: 14px;
}
section {
  min-width: 0;
  background: #eef3fb;
  border: 1.5px solid #9db0c8;
  border-radius: 12px;
  overflow: hidden;
}
.view,
.details {
  padding: 6px 10px;
  justify-content: space-between;
}
.view {
  gap: 4px;
}
.view button {
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  gap: 4px;
  font-weight: bold;
  padding: 5px 8px;
}
.view button[aria-pressed='true'] {
  background: #fff;
  border-color: #94acc8;
  box-shadow: 0 1px #8d9eba;
}
.view button:hover {
  background: #fff;
}
.details {
  font-size: 13px;
}
.paper {
  height: clamp(300px, 49cqw, 366px);
  background: white;
  display: flex;
  overflow: auto;
  overscroll-behavior: contain;
  border-block: 1px solid #c2d0df;
}
canvas {
  display: block;
  cursor: crosshair;
  margin: auto;
  flex: none;
  max-width: 100%;
  max-height: 100%;
}
.zoom canvas {
  max-width: none;
  max-height: none;
  height: auto;
}
aside {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
label {
  white-space: nowrap;
  min-height: 29px;
  font-size: 13px;
}
label b {
  width: 45px;
  text-align: right;
}
input[type='range'] {
  padding: 0;
  min-width: 0;
  flex: 1;
  accent-color: #41699f;
}
.heading {
  justify-content: space-between;
  padding-top: 8px;
  margin-top: 3px;
  border-top: 1px dashed #9fb3ce;
}
.heading button {
  color: #275392;
  font-size: 13px;
  text-decoration: underline;
}
.legend {
  overflow: auto;
  flex: 1 1 0;
  min-height: 0;
  display: grid;
  align-content: start;
  gap: 3px;
  scrollbar-width: thin;
}
.legend button {
  background: #f5f8fc;
  display: grid;
  grid-template-columns: 30px 1fr auto;
  text-align: left;
  border: 1px solid transparent;
  padding: 2px 7px 2px 3px;
  border-radius: 7px;
  font-size: 13px;
  gap: 6px;
}
.legend i {
  display: grid;
  place-items: center;
  height: 25px;
  border: 1px solid #233a5666;
  border-radius: 5px;
  font-style: normal;
  font-weight: bold;
}
.legend button:hover,
.legend button[aria-pressed='true'] {
  border-color: #4472a1;
  background: #e2eeff;
}
.legend b {
  font-size: 12px;
}
@container (max-width:570px) {
  .workspace {
    grid-template-columns: 1fr;
    gap: 9px;
  }
  .legend {
    flex: auto;
    max-height: 245px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .legend button {
    grid-template-columns: 27px 1fr;
    grid-template-rows: auto auto;
    font-size: 12px;
    gap: 0 5px;
  }
  .legend i {
    grid-row: span 2;
    height: 32px;
  }
  .paper {
    height: min(98cqw, 385px);
  }
  header small {
    display: none;
  }
  .btn {
    font-size: 13px;
    padding: 7px;
    gap: 4px;
  }
  .heading {
    padding-top: 6px;
    margin: 0;
  }
  .view {
    padding: 6px;
  }
}
</style>
