<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import {
  ArrowLeftRight,
  Download,
  FolderOpen,
  LockKeyhole,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-vue-next'
import {
  bytes,
  dimensions,
  encode,
  inspect,
  limits,
  maxEdge,
  read,
  type Format,
} from './image'
import UploadArt from './UploadArt.vue'

const props = defineProps<{ active: boolean }>()
const picker = ref<HTMLInputElement>()
const source = shallowRef<ReturnType<typeof read>>()
const output = ref<{ url: string; size: number }>()
const error = ref('')
const loading = ref(false)
const dragging = ref(false)
const zoom = ref(false)
const split = ref(50)
const edge = ref<number | string>(1920)
const quality = ref(80)
const format = ref<Format>('webp')
const valid = computed(
  () =>
    typeof edge.value === 'number' &&
    Number.isInteger(edge.value) &&
    edge.value >= 1 &&
    edge.value <= maxEdge,
)
const size = computed(() =>
  source.value && valid.value
    ? dimensions(source.value.image, Number(edge.value)).join(' × ')
    : '',
)
const filename = computed(
  () =>
    (source.value?.name.replace(/\.[^.]*$/, '') || 'image') +
    '-压缩.' +
    (format.value === 'jpeg' ? 'jpg' : 'webp'),
)
const change = computed(() =>
  source.value && output.value
    ? (output.value.size / source.value.size - 1) * 100
    : 0,
)
const saving = computed(() => {
  const n = change.value
  if (Math.abs(n) < 0.05) return '大小接近原图'
  return (n < 0 ? '节省 ' : '增大 ') + Math.abs(n).toFixed(1) + '%'
})

let pending: ReturnType<typeof read> | undefined
let generation = 0,
  revision = 0,
  timer = 0,
  encoding = false
function reset() {
  generation++
  pending?.close()
  pending = undefined
  source.value?.close()
  source.value = undefined
  error.value = ''
  loading.value = false
  zoom.value = false
  split.value = 50
}
async function load(files: FileList | null | undefined) {
  dragging.value = false
  if (!files) return
  reset()
  if (files.length !== 1) {
    error.value = '一次只处理一张图片，请选择一个图片文件。'
    return
  }
  const file = files[0],
    ticket = generation
  loading.value = true
  try {
    await inspect(file)
    if (ticket !== generation) return
    const item = read(file)
    pending = item
    await item.loaded
    if (ticket !== generation) return
    pending = undefined
    source.value = item
  } catch (e) {
    if (ticket === generation) {
      pending?.close()
      pending = undefined
      error.value = e instanceof Error ? e.message : '图片读取失败，请重试。'
    }
  } finally {
    if (ticket === generation) loading.value = false
  }
}
function choose() {
  const input = picker.value!
  if (input.files?.length) load(input.files)
  input.value = ''
}
function drop(event: DragEvent) {
  dragging.value = false
  if (event.dataTransfer?.files.length) load(event.dataTransfer.files)
}
function leave(event: DragEvent) {
  const next = event.relatedTarget
  if (
    !(next instanceof Node) ||
    !(event.currentTarget as HTMLElement).contains(next)
  )
    dragging.value = false
}
function release() {
  if (output.value) URL.revokeObjectURL(output.value.url)
  output.value = undefined
}
// Canvas encoding cannot be cancelled. Keep at most one encoder alive and
// coalesce changes made during a job into a single new request.
function schedule() {
  clearTimeout(timer)
  if (
    !props.active ||
    encoding ||
    !source.value ||
    !valid.value ||
    output.value
  )
    return
  timer = window.setTimeout(compress, 150)
}
async function compress() {
  if (!source.value || !props.active || !valid.value) return
  const job = revision
  encoding = true
  try {
    const blob = await encode(
      source.value.image,
      Number(edge.value),
      quality.value,
      format.value,
    )
    if (job === revision)
      output.value = { url: URL.createObjectURL(blob), size: blob.size }
  } catch (e) {
    if (job === revision)
      error.value = e instanceof Error ? e.message : '压缩失败，请换个设置。'
  } finally {
    encoding = false
    if (job !== revision) schedule()
  }
}
watch(
  [source, format, quality, edge],
  () => {
    revision++
    release()
    if (source.value) error.value = ''
    schedule()
  },
  { flush: 'sync' },
)
watch(
  () => props.active,
  (active) => {
    if (!active) {
      clearTimeout(timer)
      revision++
      dragging.value = false
    } else if (!error.value) schedule()
  },
)
onBeforeUnmount(() => {
  reset()
  release()
  clearTimeout(timer)
})
</script>
<template>
  <div
    class="compressor"
    :class="{ dragging }"
    @dragover.prevent.stop="
      dragging = !!$event.dataTransfer?.types.includes('Files')
    "
    @dragleave="leave"
    @drop.prevent.stop="drop"
  >
    <input
      type="file"
      hidden
      ref="picker"
      accept="image/png,image/jpeg,image/webp"
      @change="choose"
    />
    <div v-if="source" class="file">
      <button @click="picker?.click()"><FolderOpen :size="17" />换一张</button>
      <span :title="source.name">{{ source.name }}</span>
      <button :aria-pressed="zoom" @click="zoom = !zoom">
        <component :is="zoom ? ZoomOut : ZoomIn" :size="16" />{{
          zoom ? '还原' : '放大 3×'
        }}
      </button>
      <button aria-label="移除图片" title="移除图片" @click="reset">
        <X :size="18" />
      </button>
    </div>
    <button v-if="!source" class="empty" @click="picker?.click()">
      <UploadArt />
      <strong>{{ loading ? '正在读取…' : '选择图片，或拖到这里' }}</strong>
      <span>PNG / JPG / WebP</span>
      <small>{{ limits }}</small>
    </button>
    <div v-else class="compare" :style="{ '--divider': split + '%' }">
      <div class="layer" :class="{ left: output }">
        <img :class="{ zoom }" :src="source.url" alt="原图" draggable="false" />
      </div>
      <div v-if="output" class="layer right">
        <img
          :class="{ zoom }"
          :src="output.url"
          alt="压缩效果"
          draggable="false"
        />
      </div>
      <div class="tag">
        原图 · {{ bytes(source.size)
        }}<small
          >{{ source.image.naturalWidth }} ×
          {{ source.image.naturalHeight }}</small
        >
      </div>
      <div class="tag result">
        {{
          output
            ? '压缩后 · ' + bytes(output.size)
            : error || !valid
              ? '等待调整'
              : '处理中…'
        }}<small>{{ size }}</small>
      </div>
      <template v-if="output">
        <i class="divider"><ArrowLeftRight :size="34" /></i>
        <input
          v-model.number="split"
          type="range"
          min="0"
          max="100"
          aria-label="左右拖动，对比原图和压缩效果"
          :aria-valuetext="'原图占 ' + split + '%'"
        />
      </template>
    </div>
    <div class="settings">
      <div class="formats" role="group" aria-label="输出格式">
        <button
          v-for="kind in ['webp', 'jpeg'] as const"
          :key="kind"
          :aria-pressed="format === kind"
          @click="format = kind"
        >
          {{ kind === 'jpeg' ? 'JPG' : 'WebP' }}
        </button>
      </div>
      <label class="edge"
        >长边上限<input
          v-model.number="edge"
          type="number"
          min="1"
          :max="maxEdge"
          inputmode="numeric"
          :aria-invalid="!valid"
        />
        px</label
      >
      <label class="quality"
        >质量<input type="range" v-model.number="quality" min="1" max="100" /><b
          >{{ quality }}%</b
        ></label
      >
    </div>
    <div role="status" class="status">
      <span v-if="error || !valid" class="warning">{{
        error || '请输入 1 至 ' + maxEdge + ' 之间的整数。'
      }}</span>
      <template v-else>
        <span
          >{{ format === 'jpeg' ? '透明区域转为白色' : '保留透明背景' }} ·
          等比缩小，动图转静态</span
        >
        <b v-if="output" :class="{ warning: change > 0 }">{{ saving }}</b>
      </template>
    </div>
    <div class="bottom">
      <span><LockKeyhole :size="15" />本机处理，不上传</span>
      <a :href="output?.url" :download="filename" :aria-disabled="!output"
        ><Download :size="17" />下载 {{ format === 'jpeg' ? 'JPG' : 'WebP' }}</a
      >
    </div>
  </div>
</template>
<style scoped>
.compressor {
  position: relative;
  container-type: inline-size;
  display: grid;
  gap: 11px;
  grid-template-columns: minmax(0, 1fr);
  font-size: 14px;
  color: #243958;
}
.dragging:after {
  content: '松开鼠标，开始压缩';
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border: 3px dashed #79d6ff;
  background: #132b52ed;
  border-radius: 12px;
  color: white;
  font-weight: bold;
  pointer-events: none;
}
.empty,
.compare {
  position: relative;
  border-radius: 12px;
  background: repeating-conic-gradient(#253555 0 25%, #202e47 0 50%) 0 0/24px
    24px;
  height: clamp(195px, 38cqw, 272px);
  color: #fff;
  overflow: hidden;
}
.empty {
  height: clamp(236px, 44cqw, 316px);
  flex-direction: column;
  gap: 5px;
  border: 2px solid #142446;
  outline: 2px dashed #759cc9;
  outline-offset: -12px;
}
.empty:hover,
.empty:focus-visible {
  outline-color: #ffcd75;
}
.empty svg {
  width: clamp(106px, 21cqw, 145px);
  margin-bottom: 3px;
}
.empty strong {
  font-size: clamp(16px, 3cqw, 20px);
}
.empty span {
  color: #bdeaff;
  font-weight: 600;
}
.empty small {
  color: #dae5f7;
  font-size: 12px;
}
.file,
.bottom,
.settings,
.formats,
.status,
label,
.bottom span,
.bottom a {
  display: flex;
  align-items: center;
  gap: 8px;
}
.file span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}
.file button,
.formats button,
.bottom a {
  white-space: nowrap;
  font-weight: 700;
  background: #f3f8ff;
  border: 1px solid #aebfd7;
  border-radius: 8px;
  gap: 5px;
  padding: 6px 11px;
  min-height: 36px;
}
.file button:hover,
.formats button:hover {
  background: #dcecff;
}
.layer,
.layer img,
.compare input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.layer img {
  object-fit: contain;
}
.zoom {
  transform: scale(3);
}
.left {
  clip-path: inset(0 calc(100% - var(--divider)) 0 0);
}
.right {
  clip-path: inset(0 0 0 var(--divider));
}
.tag {
  position: absolute;
  pointer-events: none;
  z-index: 1;
  top: 9px;
  left: 9px;
  padding: 4px 8px;
  font-size: 13px;
  background: #10203ce3;
  border-radius: 6px;
  font-weight: 600;
}
.tag small {
  display: block;
  color: #cadbf6;
  font-size: 12px;
}
.result {
  left: auto;
  right: 9px;
  text-align: right;
}
.compare input {
  opacity: 0;
  margin: 0;
  padding: 0;
  cursor: ew-resize;
  touch-action: pan-y;
}
.divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--divider);
  width: 2px;
  background: #fff;
  box-shadow: 0 0 4px #0e223c;
}
.divider svg {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  background: #fff;
  padding: 7px;
  color: #21304f;
  border-radius: 50%;
  box-shadow: 0 2px 6px #06213a66;
}
.compare:focus-within .divider svg {
  outline: 3px solid #ffab24;
}
.settings {
  justify-content: space-between;
  gap: clamp(8px, 3cqw, 22px);
  font-weight: 600;
}
.formats {
  gap: 0;
}
.formats button:first-child {
  border-radius: 8px 0 0 8px;
}
.formats button:last-child {
  border-radius: 0 8px 8px 0;
}
.formats button[aria-pressed='true'],
.bottom a {
  background: #315ab3;
  color: #fff;
  border-color: #264787;
}
label {
  white-space: nowrap;
}
.edge input {
  width: 84px;
  padding: 6px;
  border: 1px solid #9aafca;
  border-radius: 7px;
  height: 36px;
  background: #fff;
}
.quality {
  flex: 1;
  min-width: 0;
}
.quality input {
  min-width: 0;
  flex: 1;
  height: 30px;
  accent-color: #315ab3;
}
.quality b {
  width: 39px;
  text-align: right;
}
.bottom,
.status {
  justify-content: space-between;
  color: #4f627d;
  font-size: 13px;
}
.bottom span {
  gap: 4px;
}
.bottom a {
  text-decoration: none;
  font-size: 14px;
  min-height: 40px;
  padding: 8px 17px;
}
.bottom a[href]:hover {
  background: #1d448f;
}
.bottom a[aria-disabled='true'] {
  opacity: 0.54;
  cursor: default;
}
.status b {
  white-space: nowrap;
  color: #167153;
}
.status .warning {
  color: #ae421f;
}
@container (max-width:530px) {
  .settings {
    flex-wrap: wrap;
    gap: 6px;
    font-size: 13px;
  }
  .quality {
    flex-basis: 100%;
  }
  .edge {
    gap: 4px;
  }
  .edge input {
    font-size: 16px;
    width: 70px;
  }
  .file button,
  .formats button,
  .bottom a {
    padding: 5px 8px;
    font-size: 13px;
  }
  .file {
    gap: 5px;
  }
  .status {
    font-size: 12px;
    flex-wrap: wrap;
    gap: 4px;
  }
}
@container (max-width:350px) {
  .bottom {
    font-size: 12px;
    gap: 3px;
  }
  .bottom a {
    padding: 5px;
  }
  .tag {
    font-size: 11px;
    padding: 3px;
    top: 5px;
    left: 5px;
  }
  .result {
    right: 5px;
    left: auto;
  }
  .tag small {
    font-size: 11px;
  }
  .formats button {
    padding: 6px 5px;
  }
}
</style>
