<script setup lang="ts">
import { computed, ref, onActivated, onDeactivated, onBeforeUnmount } from 'vue'
import {
  ScanText,
  FileImage,
  Download,
  Copy,
  Crop,
  Quote,
  Undo2,
  X,
} from 'lucide-vue-next'
import { inspect, read } from '../../studio/compress/image'
import { toast } from '../../context'
import { openTool } from '../../system'
import { seedCard } from '../card/handoff'
import { recognize, type Language } from './recognition'

const props = defineProps<{ active: boolean }>()
const picker = ref<HTMLInputElement>()
const preview = ref<HTMLCanvasElement>()
const name = ref('')
const error = ref('')
const result = ref('')
const previous = ref('')
const message = ref('')
const percent = ref(0)
const busy = ref(false)
const loading = ref(false)
const lang = ref<Language>('chi_sim+eng')
const sparse = ref(false)
const enabled = computed(() => !!name.value && !loading.value && !busy.value)
const area = ref<{ x: number; y: number; w: number; h: number }>()
let start: { id: number; x: number; y: number } | undefined
let generation = 0
let job: ReturnType<typeof recognize> | undefined
function resetImage(label: string) {
  start = area.value = undefined
  message.value = error.value = ''
  name.value = label
  loading.value = false
}
async function load(file?: File) {
  if (!file || busy.value) return
  const ticket = ++generation
  loading.value = true
  error.value = ''
  try {
    await inspect(file)
    if (ticket !== generation) return
    const source = read(file)
    try {
      await source.loaded
      if (ticket !== generation || !preview.value) return
      const { naturalWidth: w, naturalHeight: h } = source.image
      const scale = Math.min(
        1,
        4096 / Math.max(w, h),
        Math.sqrt(10000000 / (w * h)),
      )
      const canvas = preview.value
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(source.image, 0, 0, canvas.width, canvas.height)
      resetImage(file.name || '粘贴的图片')
    } finally {
      source.close()
    }
  } catch (e) {
    if (ticket === generation)
      error.value = e instanceof Error ? e.message : '图片读取失败'
  } finally {
    if (ticket === generation) loading.value = false
  }
}
function selectFile() {
  if (picker.value) {
    void load(picker.value.files?.[0])
    picker.value.value = ''
  }
}
function paste(e: ClipboardEvent) {
  if (!props.active || busy.value || !e.clipboardData?.files.length) return
  e.preventDefault()
  void load(e.clipboardData.files[0])
}
function sample() {
  if (!preview.value || busy.value) return
  generation++
  resetImage('示例 · 山湖书店')
  const canvas = preview.value
  canvas.width = 1000
  canvas.height = 510
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fffaf0'
  ctx.fillRect(0, 0, 1000, 510)
  ctx.fillStyle = '#1c344f'
  ctx.font = 'bold 70px "Microsoft YaHei",sans-serif'
  ctx.fillText('山湖书店', 80, 136)
  ctx.fillStyle = '#2e5045'
  ctx.font = 'bold 52px "Microsoft YaHei",sans-serif'
  ctx.fillText('周六下午三点，来读一本好书。', 80, 260)
  ctx.font = '54px Arial,sans-serif'
  ctx.fillText('Saturday  15:00', 80, 391)
}
function point(e: PointerEvent) {
  const b = preview.value!.getBoundingClientRect()
  const limit = (v: number) => Math.min(1, Math.max(0, v))
  return {
    x: limit((e.clientX - b.left) / b.width),
    y: limit((e.clientY - b.top) / b.height),
  }
}
function down(e: PointerEvent) {
  if (!enabled.value || !e.isPrimary || e.button !== 0) return
  start = { id: e.pointerId, ...point(e) }
  preview.value!.setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!start || e.pointerId !== start.id) return
  const { x, y } = point(e)
  area.value = {
    x: Math.min(start.x, x),
    y: Math.min(start.y, y),
    w: Math.abs(start.x - x),
    h: Math.abs(start.y - y),
  }
}
function cancelSelection() {
  start = undefined
  area.value = undefined
}
function finish(e: PointerEvent) {
  if (!start || e.pointerId !== start.id) return
  move(e)
  start = undefined
  const b = preview.value!.getBoundingClientRect()
  if (!area.value || area.value.w * b.width < 6 || area.value.h * b.height < 6)
    area.value = undefined
}
function inputImage() {
  const image = preview.value!
  const r = area.value || { x: 0, y: 0, w: 1, h: 1 }
  const w = r.w * image.width,
    h = r.h * image.height
  const scale = Math.min(
    2,
    Math.max(1, 900 / Math.max(w, h)),
    2400 / Math.max(w, h),
    Math.sqrt(4200000 / (w * h)),
  )
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale) + 40
  canvas.height = Math.round(h * scale) + 40
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(
    image,
    image.width * r.x,
    image.height * r.y,
    w,
    h,
    20,
    20,
    canvas.width - 40,
    canvas.height - 40,
  )
  return canvas
}
async function scan() {
  if (!enabled.value) return
  busy.value = true
  error.value = ''
  try {
    job = recognize(inputImage(), lang.value, sparse.value, (text, n) => {
      message.value = text
      percent.value = n
    })
    const text = await job.result
    if (!text) {
      error.value = '没能读到文字，请试试框选文字区域或切换排版。'
      return
    }
    if (result.value !== text) previous.value = result.value
    result.value = text
  } catch (e) {
    error.value = e instanceof Error ? e.message : '识别失败，请重试。'
  } finally {
    job = undefined
    busy.value = false
    message.value = ''
  }
}
function restore() {
  const current = result.value
  result.value = previous.value
  previous.value = current
}
function card() {
  seedCard(result.value, '')
  openTool('card')
}
async function copy() {
  try {
    await navigator.clipboard.writeText(result.value)
    toast('文字已复制')
  } catch {
    toast('请手动选择文字复制')
  }
}
function download() {
  const link = document.createElement('a')
  link.download = '识别文字.txt'
  link.href = URL.createObjectURL(
    new Blob([result.value], { type: 'text/plain;charset=utf-8' }),
  )
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 4000)
}
function leave() {
  window.removeEventListener('paste', paste)
  generation++
  loading.value = false
  job?.stop()
  start = undefined
}
onActivated(() => window.addEventListener('paste', paste))
onDeactivated(leave)
onBeforeUnmount(leave)
</script>
<template>
  <div class="ocr-tool">
    <div class="pickers">
      <button class="btn" :disabled="busy" @click="picker?.click()">
        <FileImage :size="17" />选择图片
      </button>
      <input
        hidden
        ref="picker"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        @change="selectFile"
      />
      <button class="example" :disabled="busy" @click="sample">试用示例</button>
      <select aria-label="识别语言" v-model="lang" :disabled="busy">
        <option value="chi_sim+eng">中英混合</option>
        <option value="chi_sim">简体中文</option>
        <option value="eng">仅英文</option>
      </select>
      <select aria-label="文字排版" v-model="sparse" :disabled="busy">
        <option :value="false">整段文字</option>
        <option :value="true">分散文字</option>
      </select>
    </div>
    <div class="panes">
      <div class="input-side">
        <section
          @dragover.prevent
          @drop.prevent="load($event.dataTransfer?.files[0])"
          class="stage"
        >
          <div v-show="name" class="picture">
            <canvas
              ref="preview"
              aria-label="拖选识别范围"
              @pointerdown="down"
              @pointermove="move"
              @pointerup="finish"
              @pointercancel="cancelSelection"
            />
            <i
              v-if="area"
              :style="{
                left: 100 * area.x + '%',
                top: 100 * area.y + '%',
                width: 100 * area.w + '%',
                height: 100 * area.h + '%',
              }"
            ></i>
          </div>
          <button v-if="!name" class="empty" @click="picker?.click()">
            <ScanText :size="55" :stroke-width="1.5" />
            <b>拖入图片或粘贴截图</b><small>JPG · PNG · WebP</small>
          </button>
        </section>
        <div class="actions">
          <small v-if="loading">正在读取图片…</small>
          <button v-else-if="area" :disabled="busy" @click="area = undefined">
            <Crop :size="15" />恢复整张
          </button>
          <small v-else>{{
            name ? '拖动框选识别范围' : '图片仅在本机处理'
          }}</small>
          <button v-if="busy" class="btn" @click="job?.stop()">
            <X :size="15" />取消
          </button>
          <button
            v-else
            class="btn primary run"
            :disabled="!enabled"
            @click="scan"
          >
            {{ area ? '识别选区' : '开始识别' }}
          </button>
        </div>
      </div>
      <section class="output-side">
        <textarea
          v-model="result"
          spellcheck="false"
          :readonly="busy"
          aria-label="识别结果"
          placeholder="识别结果会放在这里，可以直接修改。"
        ></textarea>
        <div class="actions">
          <button
            v-if="previous"
            title="换回上次结果"
            aria-label="换回上次结果"
            :disabled="busy"
            @click="restore"
          >
            <Undo2 :size="16" />
          </button>
          <button class="as-card" :disabled="!result.trim()" @click="card">
            <Quote :size="15" />做卡片
          </button>
          <button :disabled="!result.trim()" @click="copy">
            <Copy :size="15" />复制
          </button>
          <button class="btn save" :disabled="!result.trim()" @click="download">
            <Download :size="16" />TXT
          </button>
        </div>
      </section>
    </div>
    <div role="status">
      <div class="progress" v-if="busy">
        {{ message }} · {{ percent }}% <progress :value="percent" max="100" />
      </div>
      <p v-else-if="error" class="warn">{{ error }}</p>
      <small v-else
        >首次识别需从本站加载引擎和所选语言包。识别后请核对文字，刷新前请保存。</small
      >
    </div>
  </div>
</template>
<style scoped>
.ocr-tool {
  color: #223a53;
}
.pickers,
.actions,
.progress {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.pickers {
  margin-bottom: 16px;
}
.pickers select {
  width: auto;
  padding: 7px;
  min-width: 0;
}
.pickers .example {
  margin-right: auto;
  font-size: 14px;
  color: #245994;
}
.panes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.panes section,
.input-side {
  min-width: 0;
}
.stage,
textarea {
  height: clamp(240px, 40cqw, 348px);
  border: 1.5px solid #9eb4cd;
  border-radius: 12px;
  position: relative;
}
.stage {
  background: #dff2fc;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border: 2px dashed #7da8bb;
}
.picture {
  position: relative;
  max-width: 100%;
  overflow: hidden;
}
canvas {
  display: block;
  max-height: clamp(234px, calc(40cqw - 6px), 342px);
  max-width: 100%;
  cursor: crosshair;
  touch-action: none;
}
.picture i {
  position: absolute;
  box-shadow: 0 0 0 2000px #14263f88;
  outline: 2px solid #0484db;
  pointer-events: none;
}
.empty {
  position: absolute;
  inset: 0;
  flex-direction: column;
  gap: 12px;
  color: #2e647e;
}
.empty:hover {
  background: #c9ebfc;
}
textarea {
  display: block;
  line-height: 1.7;
  resize: none;
  padding: 15px;
}
.actions {
  margin: 12px 0 18px;
  font-size: 14px;
  min-height: 38px;
  gap: 9px;
}
.actions button {
  gap: 4px;
}
.actions .btn {
  padding: 7px 12px;
}
.input-side .btn {
  margin-left: auto;
}
.as-card {
  margin-right: auto;
}
.actions small {
  font-size: 13px;
}
.progress {
  font-size: 14px;
}
.progress progress {
  flex: 1;
  accent-color: #248570;
}
.warn {
  font-size: 14px;
  color: #b14239;
}
@container (max-width:610px) {
  .panes {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .pickers {
    gap: 8px;
    font-size: 14px;
  }
  .stage {
    height: 200px;
  }
  canvas {
    max-height: 194px;
  }
  textarea {
    height: 150px;
  }
  .actions {
    font-size: 13px;
    gap: 6px;
    margin-block: 8px 14px;
  }
}
@container (max-width:465px) {
  .pickers {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .pickers .example {
    margin: auto;
  }
  .pickers select {
    width: 100%;
  }
  .actions .btn {
    padding: 6px 9px;
  }
}
</style>
