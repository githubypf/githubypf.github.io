<script setup lang="ts">
import {
  computed,
  onActivated,
  onDeactivated,
  onUnmounted,
  ref,
  watch,
} from 'vue'
import { encode, renderSVG } from 'uqr'
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  QrCode,
  ScanLine,
} from 'lucide-vue-next'
import { incoming } from './request'
import { toast } from '../../context'

const props = defineProps<{ active: boolean }>()
const make = ref(true)
const home = location.origin + location.pathname
const source = ref(home)
const picked = ref(0)
const custom = ref(false)
const palette = [
  ['墨黑', '#162338'],
  ['靛蓝', '#2449a6'],
  ['松绿', '#116357'],
  ['莓红', '#99294f'],
  ['葡萄紫', '#674199'],
]
const ink = computed(() => palette[picked.value][1])
const bytes = computed(() => new TextEncoder().encode(source.value).length)
const options = { border: 4, ecc: 'M' } as const
const code = computed(() => {
  if (!source.value.trim() || bytes.value > 2000) return
  try {
    return encode(source.value, options)
  } catch {
    return
  }
})
const preview = ref<HTMLCanvasElement>()
watch(
  [preview, code, ink],
  ([canvas, qr, color]) => {
    if (!qr || !canvas) return
    const step = Math.ceil(1024 / qr.size)
    canvas.width = canvas.height = step * qr.size
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = color
    qr.data.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) ctx.fillRect(x * step, y * step, step, step)
      }),
    )
  },
  { flush: 'post' },
)
function fill(text: string) {
  source.value = text
  custom.value = false
  make.value = true
  incoming.value = undefined
}
watch(
  incoming,
  (request) => {
    if (!request) return
    make.value = true
    if (!custom.value || !source.value || source.value === request.url)
      fill(request.url)
  },
  { immediate: true },
)
function download(blob: Blob | null, ext: string) {
  if (!blob) return toast('没有导出成功，请重试')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '二维码.' + ext
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function save(svg = false) {
  if (!code.value || !preview.value) return
  if (!svg) return preview.value.toBlob((b) => download(b, 'png'))
  const xml = renderSVG(source.value, { ...options, blackColor: ink.value })
  download(new Blob([xml], { type: 'image/svg+xml' }), 'svg')
}

const fileInput = ref<HTMLInputElement>()
const busy = ref(false)
const result = ref('')
const error = ref('')
const fileName = ref('')
let worker: Worker | undefined
let generation = 0
function stop() {
  generation++
  worker?.terminate()
  worker = undefined
  busy.value = false
}
async function scan(file?: File) {
  if (!file) return
  stop()
  const token = generation
  fileName.value = file.name
  result.value = error.value = ''
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
    file.size > 15 * 1024 * 1024
  ) {
    error.value = '请选择 15 MB 以内的 PNG、JPG 或 WebP 图片。'
    return
  }
  busy.value = true
  try {
    const image = await createImageBitmap(file)
    if (token !== generation) {
      image.close()
      return
    }
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    worker = new Worker(new URL('./decode.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.onmessage = ({ data }: MessageEvent<string | null>) => {
      if (token !== generation) return
      stop()
      if (data) result.value = data
      else
        error.value =
          '没有读到文字二维码。请保留完整白边，换一张清晰的图片试试。'
    }
    worker.onerror = () => {
      if (token !== generation) return
      stop()
      error.value = '识别程序未能启动，请刷新重试。'
    }
    worker.postMessage(pixels, [pixels.data.buffer])
  } catch {
    if (token === generation) {
      stop()
      error.value = '无法读取这张图片，请重选。'
    }
  }
}
function pick() {
  if (!fileInput.value) return
  scan(fileInput.value.files?.[0])
  fileInput.value.value = ''
}
function paste(e: ClipboardEvent) {
  if (!props.active || make.value || !e.clipboardData?.files.length) return
  e.preventDefault()
  scan(e.clipboardData.files[0])
}
async function copyResult() {
  try {
    await navigator.clipboard.writeText(result.value)
    toast('识别结果已复制')
  } catch {
    toast('请手动选择文字复制')
  }
}
onActivated(() => window.addEventListener('paste', paste))
function leave() {
  window.removeEventListener('paste', paste)
  stop()
}
onDeactivated(leave)
onUnmounted(leave)
</script>
<template>
  <div class="qr-tool">
    <div class="tabs">
      <button :aria-pressed="make" @click="make = true">
        <QrCode :size="17" />生成二维码
      </button>
      <button :aria-pressed="!make" @click="make = false">
        <ScanLine :size="17" />识别图片
      </button>
    </div>
    <div v-if="make" class="maker">
      <section>
        <div v-if="incoming" class="incoming">
          收到一条文章链接<button @click="fill(incoming.url)">替换内容</button
          ><button @click="incoming = undefined">忽略</button>
        </div>
        <label for="qr-content">网址或文字</label>
        <textarea
          id="qr-content"
          v-model="source"
          placeholder="输入要分享的内容"
          rows="5"
          spellcheck="false"
          @input="custom = true"
        ></textarea>
        <div class="line">
          <small :class="{ warn: bytes > 2000 }">{{ bytes }} / 2000 字节</small>
          <button @click="fill(home)">填入本站</button>
          <button @click="fill('')">清空</button>
        </div>
        <b>二维码颜色</b>
        <div class="inks">
          <button
            v-for="([name, color], i) of palette"
            :key="color"
            :style="{ background: color }"
            :title="name"
            :aria-label="name"
            :aria-pressed="i === picked"
            @click="picked = i"
          >
            <Check v-if="i === picked" :size="18" />
          </button>
        </div>
        <small>二维码可被任何人读取，请留意分享的内容。</small>
      </section>
      <div class="paper">
        <canvas v-if="code" ref="preview" aria-label="二维码预览"></canvas>
        <div class="placeholder" v-else role="status">
          <QrCode :size="48" />{{
            source.trim() ? '内容过长，请缩短后再生成' : '输入内容后预览'
          }}
        </div>
        <div class="exports">
          <button class="btn primary" :disabled="!code" @click="save()">
            <Download :size="16" />PNG
          </button>
          <button class="btn" :disabled="!code" @click="save(true)">SVG</button>
        </div>
      </div>
    </div>
    <section v-else class="scan">
      <input
        hidden
        ref="fileInput"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        @change="pick"
      />
      <button
        class="drop"
        @click="fileInput?.click()"
        @dragover.prevent
        @drop.prevent="scan($event.dataTransfer?.files[0])"
      >
        <ImagePlus :size="36" />
        <b>{{ busy ? '正在识别…' : '选择二维码图片' }}</b>
        <small>也可以拖到这里或直接粘贴截图</small>
      </button>
      <small>{{ fileName }}</small>
      <p v-if="error" class="warn" role="alert">{{ error }}</p>
      <template v-if="result">
        <div class="line">
          <b>识别结果</b
          ><button @click="copyResult"><Copy :size="15" />复制文字</button>
        </div>
        <textarea
          readonly
          aria-label="识别结果"
          :value="result"
          rows="4"
        ></textarea>
      </template>
      <small>图片在本机识别，识别出的链接不会自动打开。</small>
    </section>
  </div>
</template>
<style scoped>
.qr-tool {
  max-width: 790px;
  margin: auto;
  color: #203954;
}
.tabs,
.line,
.inks,
.exports,
.incoming {
  display: flex;
  gap: 12px;
  align-items: center;
}
.tabs {
  background: #e2ecf6;
  border-radius: 12px;
  padding: 4px;
  gap: 3px;
  margin: 0 auto 18px;
  max-width: 360px;
}
.tabs button {
  flex: 1;
  padding: 8px 0;
  font-weight: 600;
  gap: 5px;
  font-size: 14px;
}
.tabs [aria-pressed='true'] {
  background: white;
  box-shadow: 0 2px 3px #16255326;
  border-radius: 9px;
}
.maker {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: clamp(12px, 3cqw, 26px);
  align-items: center;
}
.maker section {
  min-width: 0;
}
label {
  display: block;
  font-weight: bold;
  margin-bottom: 8px;
}
textarea {
  display: block;
  resize: vertical;
  line-height: 1.65;
}
.line {
  margin: 8px 0 18px;
  gap: 10px;
  font-size: 14px;
  flex-wrap: wrap;
}
.line :first-child {
  margin-right: auto;
}
.line button,
.incoming button {
  color: #265d94;
  font-weight: 600;
}
.line button:hover,
.incoming button:hover {
  text-decoration: underline;
}
.inks {
  margin: 10px 0 15px;
}
.inks button {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: white;
}
.inks button[aria-pressed='true'] {
  outline: 2px solid #476481;
  outline-offset: 3px;
}
.paper,
.scan {
  border: 2px solid #25304a;
  border-radius: 15px;
  box-shadow: 0 3px #25304a;
  padding: clamp(12px, 3cqw, 24px);
}
.paper {
  background-color: #d6edff;
  background-image: radial-gradient(#9ec2e0 1px, transparent 1px);
  background-size: 12px 12px;
}
canvas,
.placeholder {
  display: block;
  width: min(100%, 262px);
  aspect-ratio: 1/1;
  margin: auto;
  image-rendering: pixelated;
  background: white;
  border-radius: 8px;
  box-shadow: 0 3px 6px #27497021;
}
.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 18px;
  gap: 12px;
}
.exports {
  justify-content: center;
  margin: 15px 0 4px;
  flex-wrap: wrap;
}
.scan {
  max-width: 590px;
  margin: auto;
  background: white;
  overflow-wrap: anywhere;
}
.drop {
  width: 100%;
  flex-direction: column;
  padding: 36px 10px;
  background: #e6f4fb;
  border: 2px dashed #7c9fbf;
  border-radius: 12px;
  margin-bottom: 8px;
}
.drop:hover {
  background: #d7efff;
}
.scan small {
  display: block;
  margin-top: 8px;
}
.scan .line {
  margin: 8px 0;
}
.warn {
  color: #a5363c;
}
.incoming {
  padding: 8px;
  font-size: 13px;
  border-radius: 8px;
  margin-bottom: 12px;
  background: #ffedc5;
  flex-wrap: wrap;
}
@container (max-width:570px) {
  .maker {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .tabs {
    margin-bottom: 10px;
  }
  .maker textarea {
    height: 76px;
  }
  .line {
    font-size: 13px;
    gap: 6px;
    margin: 6px 0;
  }
  .inks {
    margin-bottom: 10px;
  }
  .paper canvas,
  .placeholder {
    max-width: clamp(154px, 23vh, 210px);
  }
  .exports {
    margin-block: 10px 0;
  }
  .maker section > small {
    font-size: 12px;
  }
}
</style>
