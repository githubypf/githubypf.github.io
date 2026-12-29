<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  onActivated,
  onDeactivated,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { Download, Images, ArrowUp, ArrowDown, X, Undo2 } from 'lucide-vue-next'
import AwayScene from '../../outing/AwayScene.vue'
import { sprite } from '../../outing/print'
import { inspect, read } from '../../studio/compress/image'
import { photo, plan, paint, save, type Photo } from './layout'

import { requests, limit as total, type AlbumPhoto } from './handoff'
const photos = shallowRef<Photo[]>([])
const picker = ref<HTMLInputElement>()
const sample = ref<HTMLButtonElement>()
const canvas = ref<HTMLCanvasElement>()
const mode = ref(0)
const gap = ref(16)
const stamp = ref(false)
const crop = ref(false)
const caption = ref('')
const color = ref('#fff8e6')
const colors = [
  '#fff8e6',
  '#ffffff',
  '#ffe1e7',
  '#d6f4ea',
  '#d8eaff',
  '#273349',
]
const sizes = ['长图', '横拼', '两列', '三列']
const busy = ref(false)
const note = ref('')
const undo = shallowRef<{ item: Photo; index: number }>()

let closed = false
onBeforeUnmount(() => (closed = true))
const sheet = computed(() =>
  plan(
    photos.value,
    mode.value,
    gap.value,
    color.value,
    caption.value.trim(),
    stamp.value,
    crop.value,
  ),
)
const failed = ref(false)
watch(
  sheet,
  (p) => {
    failed.value = false
    if (!canvas.value) return
    if (!p) {
      canvas.value.width = canvas.value.height = 0
      return
    }
    try {
      paint(canvas.value, p, true)
    } catch {
      failed.value = true
    }
  },
  { flush: 'post' },
)
const visible = ref(false)
onMounted(() => (visible.value = true))
onActivated(() => (visible.value = true))
onDeactivated(() => (visible.value = false))
watch([visible, busy, requests], () => {
  if (!visible.value || busy.value || !requests.value.length) return
  // Consume each handoff once, including when KeepAlive restores the tool.
  const [batch, ...waiting] = requests.value
  requests.value = waiting
  void add(batch)
})
async function loadPhoto(f: File | AlbumPhoto) {
  if ('url' in f) {
    const img = new Image()
    img.src = f.url
    try {
      await img.decode()
      if (!closed) return photo(img, f.name)
    } catch {
      throw Error('相册原图读取失败。')
    }
    return
  }
  await inspect(f)
  const src = read(f)
  try {
    await src.loaded
    if (!closed) return photo(src.image, f.name)
  } finally {
    src.close()
  }
}

async function add(files: FileList | AlbumPhoto[] | null) {
  if (busy.value || !files?.length) return
  const fromAlbum = Array.isArray(files)
  const queue = [...files].slice(0, total - photos.value.length)
  const skipped = files.length - queue.length
  if (picker.value) picker.value.value = ''
  const batch: Photo[] = []
  const failures: string[] = []
  busy.value = true
  try {
    for (const f of queue) {
      note.value = '正在处理 ' + f.name
      try {
        const image = await loadPhoto(f)
        if (image) batch.push(image)
      } catch (e) {
        failures.push(
          f.name + ' ' + (e instanceof Error ? e.message : '读取失败'),
        )
      }
      if (closed) return
    }
    const append = photos.value.length > 0
    if (fromAlbum && !append && batch.length) mode.value = 2
    photos.value = [...photos.value, ...batch]
    if (photos.value.length === total) undo.value = undefined
    note.value = [
      fromAlbum && append && batch.length
        ? '已追加相册中的 ' + batch.length + ' 张照片，原有排版已保留。'
        : '',
      skipped ? '已达上限，跳过 ' + skipped + ' 张。' : '',
      failures.length ? failures.length + ' 张未添加。' + failures[0] : '',
    ].join('')
  } finally {
    busy.value = false
  }
}
async function example() {
  if (!sample.value || busy.value) return
  const svgs = Array.from(sample.value.querySelectorAll('svg'))
  busy.value = true
  note.value = ''
  try {
    photos.value = await Promise.all(
      svgs.map(async (el, i) =>
        photo(await sprite(el), ['海边列车', '枫叶温泉', '雪山极光'][i]),
      ),
    )
    undo.value = undefined
  } catch {
    note.value = '示例加载失败，仍可使用本机照片。'
  } finally {
    busy.value = false
  }
}
function reorder(i: number, by: number) {
  const list = photos.value.slice()
  const [item] = list.splice(i, 1)
  if (by) list.splice(i + by, 0, item)
  else undo.value = { item, index: i }
  photos.value = list
  note.value = ''
}
function restore() {
  if (!undo.value || photos.value.length >= total) return
  const list = photos.value.slice()
  list.splice(undo.value.index, 0, undo.value.item)
  photos.value = list
  undo.value = undefined
}
async function download() {
  if (!sheet.value || busy.value) return
  busy.value = true
  note.value = '正在生成 PNG…'
  try {
    await save(sheet.value)
    note.value = ''
  } catch {
    note.value = '导出失败，请减少图片数量后重试。'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div
    class="collage-tool"
    @dragover.prevent
    @drop.prevent="add($event.dataTransfer?.files ?? null)"
  >
    <input
      type="file"
      ref="picker"
      hidden
      multiple
      accept="image/png,image/jpeg,image/webp"
      @change="add(picker?.files ?? null)"
    />
    <div class="bar-top">
      <button
        class="btn add"
        :disabled="busy || photos.length === total"
        @click="picker?.click()"
      >
        <Images :size="16" />添加照片
      </button>
      <span>{{ photos.length }} / {{ total }}</span>
      <button
        class="btn primary save"
        :disabled="busy || !sheet || failed"
        @click="download"
      >
        <Download :size="16" />导出 PNG
      </button>
    </div>
    <div role="status" v-if="note || failed" class="notice">
      {{ failed ? '预览失败，请减少照片数量。' : note }}
    </div>
    <div class="desk">
      <div class="settings">
        <div class="tabs" aria-label="拼贴布局">
          <button
            v-for="(label, i) in sizes"
            :key="label"
            :aria-pressed="mode === i"
            @click="mode = i"
          >
            {{ label }}
          </button>
        </div>
        <small v-if="mode < 2">等比拼接，保留完整画面。</small>
        <label v-else class="crop">
          <input type="checkbox" v-model="crop" />裁成等大格子
          <small>{{ crop ? '居中裁切' : '保留完整画面' }}</small>
        </label>
        <label class="line"
          >留白<input type="range" min="0" max="60" v-model.number="gap" /><b
            >{{ gap / 10 }}%</b
          ></label
        >
        <div class="colors">
          <input type="color" aria-label="自选底色" v-model="color" />
          <button
            v-for="c in colors"
            :key="c"
            :style="{ background: c }"
            :aria-label="'底色 ' + c"
            :aria-pressed="color === c"
            @click="color = c"
          ></button>
        </div>
        <div class="caption">
          <input
            type="text"
            aria-label="题字"
            placeholder="写一句题字（可选）"
            maxlength="32"
            v-model="caption"
          />
          <label><input type="checkbox" v-model="stamp" />邮戳</label>
        </div>
        <div class="order">
          <b>照片顺序</b
          ><button v-if="undo" :disabled="busy" @click="restore">
            <Undo2 :size="15" />撤销移除
          </button>
        </div>
        <div class="strip">
          <div class="photo" v-for="(p, i) in photos" :key="p.id">
            <img :src="p.thumb" alt="" />
            <span :title="p.name">{{ i + 1 }} · {{ p.name }}</span>
            <button
              title="前移"
              aria-label="前移"
              class="up"
              :disabled="busy || !i"
              @click="reorder(i, -1)"
            >
              <ArrowUp :size="17" />
            </button>
            <button
              title="后移"
              aria-label="后移"
              class="down"
              :disabled="busy || i === photos.length - 1"
              @click="reorder(i, 1)"
            >
              <ArrowDown :size="17" />
            </button>
            <button
              title="移除"
              aria-label="移除"
              class="remove"
              :disabled="busy"
              @click="reorder(i, 0)"
            >
              <X :size="17" />
            </button>
          </div>
          <small v-if="!photos.length">选择多张图片，或拖到这里。</small>
        </div>
      </div>
      <div class="preview">
        <div class="surface" v-show="sheet">
          <canvas ref="canvas" aria-label="拼贴预览" />
        </div>
        <button
          ref="sample"
          class="sample"
          :disabled="busy"
          v-if="!sheet"
          @click="example"
        >
          <span class="cards"
            ><AwayScene v-for="n in 3" :key="n" :index="n - 1"
          /></span>
          <b>试试三张风景插画</b>
          <small>点这里体验拼贴</small>
        </button>
        <small v-if="sheet" class="resolution"
          >{{ sheet.width }} × {{ sheet.height }} px · PNG</small
        >
      </div>
    </div>
    <small>支持 JPG、PNG、WebP。照片只在本机处理，关闭工具箱前请导出。</small>
  </div>
</template>
<style scoped>
.collage-tool {
  container-type: inline-size;
  font-size: 14px;
  color: #304159;
}
.bar-top,
.line,
.colors,
.caption,
.caption label,
.order,
.photo {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bar-top {
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.add {
  background: #d4f4e4;
}
.save,
.order button {
  margin-left: auto;
}
.bar-top span,
small {
  font-size: 12px;
  color: #546782;
}
small {
  display: block;
}
.notice {
  font-size: 13px;
  margin: 6px 0 10px;
  color: #365873;
  overflow-wrap: anywhere;
}
.desk {
  display: grid;
  grid-template-columns: minmax(295px, 2fr) minmax(0, 3fr);
  gap: 16px;
  margin-bottom: 12px;
}
.tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 4px;
  background: #dfeafa;
  border-radius: 10px;
  margin-bottom: 4px;
}
.tabs button {
  min-height: 34px;
  border-radius: 7px;
  font-size: 14px;
}
.tabs button:hover {
  background: #edf5ff;
}
.tabs [aria-pressed='true'] {
  background: white;
  color: #1b487e;
  box-shadow: 0 2px 3px #7896bf78;
  font-weight: bold;
}
.line {
  margin: 10px 0;
  white-space: nowrap;
  font-size: 13px;
}
.line b {
  width: 42px;
  text-align: right;
}
input[type='range'] {
  flex: 1;
  padding: 0;
  min-width: 0;
}
input {
  accent-color: #305487;
}
input[type='color'] {
  width: 47px;
  height: 36px;
  padding: 2px;
  cursor: pointer;
}
.colors {
  justify-content: space-between;
}
.colors button {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid #16283a36;
}
.colors button[aria-pressed='true'],
.colors button:hover {
  box-shadow:
    0 0 0 2px white,
    0 0 0 4px #5274a6;
}
.caption {
  margin: 12px 0;
}
.caption label {
  white-space: nowrap;
  gap: 4px;
  cursor: pointer;
}
.crop {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
}
.crop small {
  margin-left: auto;
}
input[type='text'] {
  min-width: 0;
  font-size: 15px;
  padding: 8px;
}
input[type='checkbox'] {
  width: 17px;
  height: 17px;
}
.order {
  height: 32px;
}
.order button {
  color: #315d99;
  font-size: 13px;
  height: 32px;
}
.strip {
  max-height: 204px;
  overflow: auto;
  overscroll-behavior: contain;
}
.photo {
  padding: 5px 0;
  gap: 4px;
  border-top: 1px solid #dce3ed;
}
.photo img {
  width: 46px;
  height: 36px;
  border-radius: 5px;
  background: white;
}
.photo span {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-size: 13px;
  flex: 1;
  min-width: 0;
  padding-left: 4px;
}
.photo button {
  width: 34px;
  height: 36px;
  border-radius: 6px;
  background: #e6eefb;
}
.photo button:hover:enabled {
  background: #d1e4ff;
}
.photo .remove {
  color: #9e4a43;
  background: #ffedeb;
}
.preview {
  border: 1px solid #c5d2e3;
  border-radius: 12px;
  background:
    radial-gradient(#bacddd 1px, transparent 1px) 0 0/10px 10px,
    #e6eff9;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 280px;
}
.surface {
  overflow: auto;
  padding: 16px;
  max-height: 396px;
  margin-block: auto;
}
canvas {
  display: block;
  max-width: 100%;
  height: auto;
  margin: auto;
  box-shadow: 0 2px 9px #29456b38;
}
.resolution {
  padding: 6px;
  text-align: center;
  background: #f1f7fd;
  border-top: 1px solid #cad6e7;
  font-variant-numeric: tabular-nums;
}
.sample {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 290px;
  flex: 1;
}
.cards {
  display: grid;
  place-items: center;
  margin-bottom: 38px;
  width: 100%;
}
.cards svg {
  grid-area: 1/1;
  width: 70%;
  max-width: 265px;
  transform: rotate(-8deg) translate(-5%, -10%);
  border: 7px solid white;
  box-shadow: 0 3px 8px #18335640;
}
.cards svg:nth-child(2) {
  transform: rotate(7deg) translate(6%, 3%);
}
.cards svg:last-child {
  transform: rotate(-3deg) translate(-1%, 13%);
}
.sample:hover b {
  color: #1869b9;
  text-decoration: underline;
}
@container (max-width:620px) {
  .desk {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .strip {
    max-height: 148px;
  }
  .preview {
    min-height: 150px;
  }
  .surface {
    max-height: 350px;
    padding: 10px;
  }
  .sample {
    min-height: 225px;
  }
  .sample .cards svg {
    max-width: 220px;
  }
  .colors {
    max-width: 350px;
  }
}
@container (max-width:340px) {
  .bar-top {
    gap: 5px;
  }
  .bar-top button {
    padding: 8px 7px;
    font-size: 13px;
    gap: 4px;
  }
  .colors button {
    width: 23px;
    height: 23px;
  }
}
</style>
