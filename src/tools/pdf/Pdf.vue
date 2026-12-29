<script setup lang="ts">
import {
  computed,
  ref,
  reactive,
  shallowRef,
  watch,
  watchEffect,
  onBeforeUnmount,
} from 'vue'
import {
  Mail,
  Images,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Trash2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-vue-next'
import { type Photo, makePdf, paginate, paint, thumbnail } from './paper'

const mode = ref<'letter' | 'album'>('letter')
const letter = reactive({
  title: '留给明天的一封信',
  body: '今天，记下一件值得高兴的小事。\n\n下班走了另一条路，发现巷口的玉兰开了。白白的一小朵，藏在路灯背后，差点没看见。\n\n明天再去看一眼吧。',
  author: '',
})
const photos = shallowRef<Photo[]>([])
const selected = ref(0)
const page = ref(0)
const canvas = ref<HTMLCanvasElement>()
const picker = ref<HTMLInputElement>()
const strip = ref<HTMLElement>()
const warning = ref('')
const status = ref('')
const controller = new AbortController()
const maxPhotos = 18
const isLetter = computed(() => mode.value === 'letter')
const layout = computed(() => {
  try {
    return {
      pages: paginate(isLetter.value ? letter : null, photos.value),
      error: '',
    }
  } catch (e) {
    return { pages: [], error: message(e) }
  }
})
const pages = computed(() => layout.value.pages)
const ready = computed(
  () =>
    !status.value &&
    pages.value.length &&
    (photos.value.length ||
      (isLetter.value &&
        (letter.title.trim() || letter.body.trim() || letter.author.trim()))),
)
function message(e: unknown) {
  return e instanceof Error ? e.message : '生成失败，请重试。'
}
watch([mode, letter], () => {
  page.value = 0
  selected.value = 0
  warning.value = ''
})
watch(
  selected,
  (i) => {
    const rail = strip.value
    const button = rail?.children[i] as HTMLElement | undefined
    if (!rail || !button) return
    const left = button.offsetLeft
    if (left < rail.scrollLeft) rail.scrollLeft = left
    else if (left + button.offsetWidth > rail.scrollLeft + rail.clientWidth)
      rail.scrollLeft = left + button.offsetWidth - rail.clientWidth
  },
  { flush: 'post' },
)
watchEffect(
  () => {
    const sheet = pages.value[page.value]
    if (canvas.value && sheet) paint(canvas.value, sheet, page.value)
  },
  { flush: 'post' },
)
onBeforeUnmount(() => controller.abort())
function choose(i: number) {
  selected.value = i
  page.value = Math.max(
    0,
    pages.value.findIndex((p) => p.photo === photos.value[i]),
  )
}
function turn(step: number) {
  page.value += step
  const photo = pages.value[page.value]?.photo
  if (photo) selected.value = photos.value.indexOf(photo)
}
async function add(files: FileList | null) {
  if (!files?.length || status.value) return
  const added: Photo[] = []
  const batch = Array.from(files).slice(0, maxPhotos - photos.value.length)
  warning.value =
    batch.length < files.length ? '最多添加 18 张图片，已跳过多余图片。' : ''
  try {
    for (const [i, file] of batch.entries()) {
      status.value = '正在读取 ' + (i + 1) + ' / ' + batch.length
      try {
        added.push(await thumbnail(file))
      } catch (e) {
        warning.value = '已跳过「' + file.name + '」。' + message(e)
      }
      if (controller.signal.aborted) return
    }
    if (added.length) {
      const first = photos.value.length
      photos.value = [...photos.value, ...added]
      choose(first)
    }
  } finally {
    status.value = ''
  }
}
function pick() {
  const input = picker.value!
  add(input.files)
  input.value = ''
}
function changePhoto(step: number) {
  const copy = photos.value.slice()
  const [photo] = copy.splice(selected.value, 1)
  if (step) copy.splice(selected.value + step, 0, photo)
  photos.value = copy
  choose(Math.max(0, Math.min(copy.length - 1, selected.value + step)))
}
async function save() {
  if (!ready.value) return
  warning.value = ''
  const snapshot = pages.value
  const name = (
    isLetter.value ? letter.title.trim() || '图文信笺' : '照片合册'
  ).replace(/[\\/:*?"<>|]/g, '-')
  status.value = '正在准备…'
  try {
    const blob = await makePdf(
      snapshot,
      (n) => (status.value = '正在制作 ' + n + ' / ' + snapshot.length),
      controller.signal,
    )
    if (controller.signal.aborted) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.download = name + '.pdf'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  } catch (e) {
    warning.value = message(e)
  } finally {
    status.value = ''
  }
}
</script>
<template>
  <div
    class="pdf-tool"
    @dragover.prevent
    @drop.prevent="add($event.dataTransfer?.files ?? null)"
  >
    <div class="desk">
      <div class="preview">
        <div class="paper">
          <canvas
            v-if="pages.length"
            ref="canvas"
            role="img"
            aria-label="PDF 页面预览"
          ></canvas>
          <button
            v-else-if="!layout.error"
            class="empty"
            :disabled="!!status"
            @click="picker?.click()"
          >
            <Images :size="48" />点此添加图片<br />也可以拖到这里
          </button>
          <small v-else>{{ layout.error }}</small>
        </div>
        <div class="pager">
          <button aria-label="上一页" :disabled="page === 0" @click="turn(-1)">
            <ChevronLeft :size="19" />
          </button>
          <span>{{
            pages.length
              ? '第 ' + (page + 1) + ' / ' + pages.length + ' 页'
              : '等待图片'
          }}</span>
          <button
            aria-label="下一页"
            :disabled="page >= pages.length - 1"
            @click="turn(1)"
          >
            <ChevronRight :size="19" />
          </button>
        </div>
      </div>
      <div class="controls-pdf">
        <div class="modes">
          <button
            data-mode="letter"
            :disabled="!!status"
            :aria-pressed="isLetter"
            @click="mode = 'letter'"
          >
            <Mail :size="18" />图文信笺
          </button>
          <button
            data-mode="album"
            :disabled="!!status"
            :aria-pressed="!isLetter"
            @click="mode = 'album'"
          >
            <Images :size="18" />多图合册
          </button>
        </div>
        <template v-if="isLetter">
          <label
            >标题<input
              aria-label="标题"
              v-model="letter.title"
              placeholder="标题（选填）"
              :disabled="!!status"
          /></label>
          <label
            >正文<textarea
              aria-label="正文"
              rows="4"
              v-model="letter.body"
              placeholder="写点什么吧…"
              :disabled="!!status"
            />
          </label>
          <label
            >署名<input
              aria-label="署名"
              v-model="letter.author"
              placeholder="署名（选填）"
              :disabled="!!status"
          /></label>
        </template>
        <input
          hidden
          ref="picker"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          @change="pick"
        />
        <button
          class="add"
          :disabled="!!status || photos.length >= maxPhotos"
          @click="picker?.click()"
        >
          <ImagePlus :size="18" />添加图片 · {{ photos.length }} /
          {{ maxPhotos }}
        </button>
        <small
          >{{
            isLetter
              ? '首图放在标题下，其余图片各占一页。'
              : '一图一页，根据图片方向自动横排或竖排。'
          }}<br v-if="!isLetter" />支持 JPG、PNG、WebP。</small
        >
        <template v-if="photos.length">
          <div class="strip" ref="strip">
            <button
              v-for="(photo, i) in photos"
              :key="i"
              :aria-pressed="i === selected"
              :title="photo.file.name"
              :aria-label="'图片 ' + (i + 1)"
              @click="choose(i)"
            >
              <img :src="photo.thumb" alt="" /><span>{{ i + 1 }}</span>
            </button>
          </div>
          <div class="sort">
            <button
              :disabled="!!status || selected === 0"
              @click="changePhoto(-1)"
            >
              <ArrowLeft :size="15" />前移
            </button>
            <button
              :disabled="!!status || selected === photos.length - 1"
              @click="changePhoto(1)"
            >
              后移<ArrowRight :size="15" />
            </button>
            <button :disabled="!!status" @click="changePhoto(0)">
              <Trash2 :size="15" />移除
            </button>
          </div>
        </template>
        <small v-if="warning || layout.error" role="alert">{{
          warning || layout.error
        }}</small>
        <button class="btn primary save" :disabled="!ready" @click="save">
          <Download :size="17" />{{ status || '下载 PDF'
          }}<span v-if="pages.length && !status"
            >A4 · {{ pages.length }} 页</span
          >
        </button>
        <small
          >仅在本机生成，不会上传。页面以图片保存，文字无法选中或搜索。关闭工具箱前请下载。</small
        >
      </div>
    </div>
  </div>
</template>
<style scoped>
.pdf-tool {
  container-type: inline-size;
  color: #283654;
  font-size: 14px;
}
.desk {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  align-items: start;
  gap: 18px;
}
.preview {
  background-color: #deeee7;
  background-image: radial-gradient(#9dc8b7 1px, transparent 1px);
  background-size: 13px 13px;
  border: 1px solid #aacdbf;
  border-radius: 14px;
  padding: 15px;
  display: grid;
  justify-items: center;
  gap: 12px;
}
.paper {
  height: 400px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}
canvas {
  max-height: 100%;
  max-width: 100%;
  width: auto;
  height: auto;
  box-shadow:
    0 6px 15px #213b3842,
    0 1px 3px #3446684f;
}
.empty {
  height: 100%;
  aspect-ratio: 595/842;
  max-width: 100%;
  border: 2px dashed #7fa798;
  background: #ffffffcd;
  color: #3d6a5a;
  flex-direction: column;
  gap: 16px;
  line-height: 1.75;
}
.pager,
.modes,
.sort,
.strip {
  position: relative;
  display: flex;
  gap: 8px;
  align-items: center;
}
.pager {
  background: white;
  border-radius: 9px;
  justify-content: center;
  font-size: 13px;
  gap: 12px;
}
.pager button {
  width: 38px;
  height: 36px;
}
.controls-pdf {
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(0, 1fr);
}
.modes button,
.sort button,
.add {
  flex: 1;
  min-height: 36px;
  gap: 6px;
  border: 1px solid #b8c5d6;
  background: #fff;
  border-radius: 8px;
  font-weight: 600;
}
.modes button {
  min-height: 39px;
  border: 2px solid #bcc9dd;
}
.modes [aria-pressed='true'] {
  background: #bcead3;
  border-color: #264258;
  box-shadow: 0 2px #264258;
}
.controls-pdf label {
  display: grid;
  align-items: baseline;
  gap: 6px;
  grid-template-columns: 34px minmax(0, 1fr);
  font-weight: 600;
}
input,
textarea {
  font:
    400 15px/1.5 'Microsoft YaHei',
    sans-serif;
  min-width: 0;
  padding: 7px 10px;
}
textarea {
  resize: vertical;
  min-height: 84px;
}
.add {
  border: 1px dashed #589680;
  background: #e8f7ed;
  color: #234d42;
}
.strip {
  padding: 2px 0;
  overflow-x: auto;
  scrollbar-width: thin;
}
.strip button {
  flex: none;
  width: 51px;
  height: 51px;
  border-radius: 7px;
  overflow: hidden;
  border: 2px solid #ccd4e5;
  position: relative;
}
.strip img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.strip span {
  position: absolute;
  bottom: 0;
  left: 0;
  font: 600 11px/16px sans-serif;
  padding: 0 4px;
  background: #1f3448d1;
  color: white;
}
.strip [aria-pressed='true'] {
  border-color: #196655;
  box-shadow: 0 0 0 2px #80c4a4;
}
.sort button:last-child {
  color: #a63634;
}
.controls-pdf button:hover:enabled {
  border-color: #276150;
}
.save {
  min-height: 43px;
  font-size: 15px;
}
.save span {
  font-size: 13px;
  margin-left: auto;
}
small {
  font-size: 12px;
  line-height: 1.5;
  color: #535d76;
  overflow-wrap: anywhere;
}
small[role='alert'] {
  color: #a83629;
}
@container (max-width:635px) {
  .desk {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .preview {
    padding: 10px;
    gap: 9px;
  }
  .paper {
    height: 250px;
  }
  input,
  textarea {
    font-size: 16px;
  }
  .sort,
  .modes {
    gap: 5px;
  }
  .sort button,
  .modes button {
    gap: 4px;
    padding: 2px;
  }
}
</style>
