<script lang="ts">
// Keep unsaved work when the user visits a different tool in the same page.
let draft: Card | undefined
</script>
<script setup lang="ts">
import { reactive, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  Download,
  ChevronLeft,
  ChevronRight,
  MoonStar,
  Sunset,
  Mail,
  Square,
  RectangleVertical,
} from 'lucide-vue-next'
import { excerpt } from './handoff'
import { render, type Card } from './render'

const themes = [
  { id: 'sunset', title: '晚霞', icon: Sunset },
  { id: 'letter', title: '信笺', icon: Mail },
  { id: 'night', title: '星夜', icon: MoonStar },
] as const
const card = reactive<Card>(
  draft ?? {
    text: '今天的晚霞，\n值得绕一点远路。',
    author: '',
    date: new Date().toLocaleDateString('sv-SE'),
    tall: false,
    theme: 'sunset',
  },
)
const dirty = ref(!!draft)
const prompt = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const page = ref(0)
const pages = ref(1)
const error = ref('')
let frame = 0
function accept() {
  if (!excerpt.value) return
  card.text = excerpt.value.text
  card.author = excerpt.value.author
  excerpt.value = undefined
  dirty.value = true
}
watch(
  excerpt,
  () => {
    if (!dirty.value || (!card.text.trim() && !card.author.trim())) accept()
    if (excerpt.value)
      nextTick(() => prompt.value?.scrollIntoView({ block: 'nearest' }))
  },
  { immediate: true },
)
function paint() {
  cancelAnimationFrame(frame)
  if (!canvas.value) return
  error.value = ''
  try {
    pages.value = render(canvas.value, card, page.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '图片绘制失败，请重试。'
    pages.value = 1
  }
}
function redraw() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(paint)
}
watch(
  card,
  () => {
    dirty.value = true
    page.value = 0
    redraw()
  },
  { flush: 'sync' },
)
watch(page, redraw, { flush: 'sync' })
onMounted(paint)
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  draft = dirty.value ? { ...card } : undefined
})
function save() {
  paint()
  if (error.value || !canvas.value || !card.text.trim()) return
  const filename =
    '文字卡片-' + (card.date || card.theme) + '-' + (page.value + 1) + '.png'
  canvas.value.toBlob((blob) => {
    if (!blob) {
      error.value = '生成失败，请重试。'
      return
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }, 'image/png')
}
</script>
<template>
  <div class="card-tool">
    <div v-if="excerpt" ref="prompt" class="incoming" role="status">
      <span
        >要把新摘录放到卡片上吗？
        <small>「{{ excerpt.text }}」</small>
      </span>
      <button class="btn primary" @click="accept">使用摘录</button>
      <button class="btn" @click="excerpt = undefined">保留草稿</button>
    </div>
    <div class="workbench">
      <div class="sample">
        <canvas
          ref="canvas"
          :class="{ tall: card.tall }"
          aria-label="文字卡片预览"
          role="img"
        ></canvas>
        <div v-if="pages > 1" class="pages">
          <button :disabled="page === 0" aria-label="上一张" @click="page--">
            <ChevronLeft :size="18" />
          </button>
          <span>已分页 · 第 {{ page + 1 }} / {{ pages }} 张</span>
          <button
            :disabled="page + 1 >= pages"
            aria-label="下一张"
            @click="page++"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>
      <div class="editor">
        <div class="picks" role="group" aria-label="卡片主题">
          <button
            v-for="t of themes"
            :key="t.id"
            :data-theme="t.id"
            :aria-pressed="t.id === card.theme"
            @click="card.theme = t.id"
          >
            <component :is="t.icon" :size="18" />{{ t.title }}
          </button>
        </div>
        <label
          >正文
          <textarea
            aria-label="卡片正文"
            rows="4"
            placeholder="写一句话，或者粘贴一段摘录…"
            v-model="card.text"
          />
        </label>
        <div class="byline">
          <label
            >署名<input
              v-model="card.author"
              aria-label="署名"
              placeholder="可不填"
          /></label>
          <label
            >日期<input type="date" aria-label="日期" v-model="card.date"
          /></label>
        </div>
        <div class="picks" role="group" aria-label="画面比例">
          <button :aria-pressed="!card.tall" @click="card.tall = false">
            <Square :size="15" />方形 1:1
          </button>
          <button :aria-pressed="card.tall" @click="card.tall = true">
            <RectangleVertical :size="15" />竖版 3:4
          </button>
        </div>
        <small v-if="error" role="alert">{{ error }}</small>
        <button
          class="btn primary save"
          :disabled="!card.text.trim() || !!error"
          @click="save"
        >
          <Download :size="17" />{{
            pages > 1 ? '下载第 ' + (page + 1) + ' 张 PNG' : '下载 PNG'
          }}<small>1440 × {{ card.tall ? 1920 : 1440 }}</small>
        </button>
        <small>只在本机生成，刷新前请下载保存。</small>
      </div>
    </div>
  </div>
</template>
<style scoped>
.card-tool {
  container-type: inline-size;
  color: #2c3554;
  font-size: 14px;
}
.incoming,
.picks,
.byline,
.pages {
  display: flex;
  align-items: center;
  gap: 8px;
}
.incoming {
  flex-wrap: wrap;
  background: #fff2cd;
  padding: 10px;
  border: 1px solid #c09a5e;
  border-radius: 10px;
  margin-bottom: 12px;
}
.incoming span {
  flex: 1;
  min-width: 160px;
  max-width: 100%;
}
.incoming small {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.incoming .btn {
  font-size: 13px;
  padding: 7px 10px;
}
.workbench {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);
  gap: 20px;
  align-items: center;
}
.sample {
  background-color: #e8ecf5;
  background-image: radial-gradient(#bac6da 1px, transparent 1px);
  background-size: 13px 13px;
  border: 1px solid #ced8e7;
  border-radius: 14px;
  padding: 15px;
  display: grid;
  place-items: center;
  gap: 10px;
}
canvas {
  display: block;
  width: 100%;
  max-width: 340px;
  height: auto;
  box-shadow:
    0 6px 12px #22324634,
    0 1px 3px #3446684f;
}
canvas.tall {
  max-width: 258px;
}
.pages {
  background: #ffffffeb;
  font-size: 13px;
  border-radius: 8px;
  justify-content: center;
  padding: 1px 4px;
}
.pages button {
  width: 34px;
  height: 34px;
}
.editor {
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0, 1fr);
}
.editor label {
  display: grid;
  gap: 5px;
  font-weight: 600;
  min-width: 0;
}
.byline label:first-child {
  flex: 1;
}
.byline label:last-child {
  width: 46%;
  min-width: 138px;
}
input,
textarea {
  padding: 7px 9px;
  min-width: 0;
  font:
    400 15px/1.5 'Microsoft YaHei',
    sans-serif;
}
input {
  height: 38px;
}
input[type='date'] {
  padding: 6px 4px;
  font-size: 14px;
}
textarea {
  resize: vertical;
  min-height: 98px;
}
.picks button {
  flex: 1;
  border: 2px solid #bac8de;
  border-radius: 9px;
  min-height: 38px;
  font-weight: 600;
  gap: 5px;
  background: white;
}
.picks button[data-theme='sunset'] {
  background: linear-gradient(130deg, #ffdfb4, #f8acb5);
  color: #542f48;
}
.picks button[data-theme='letter'] {
  background: #faf0d8;
  color: #704b40;
}
.picks button[data-theme='night'] {
  background: #313961;
  color: #fff4d2;
}
.picks button[aria-pressed='true'],
.picks button:hover {
  border-color: #253653;
  box-shadow: 0 2px #253653;
}
.picks button[aria-pressed='true']:not([data-theme]) {
  background: #d3ecf7;
}
.save {
  font-size: 15px;
  min-height: 42px;
}
.save small {
  font-weight: 500;
  margin-left: auto;
}
.editor > small {
  text-align: center;
  color: #586681;
}
.editor small[role='alert'] {
  color: #a03928;
}
@container (max-width:600px) {
  .incoming span {
    flex-basis: 100%;
  }
  .incoming button {
    flex: 1;
  }
  .workbench {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .sample {
    padding: 10px;
  }
  canvas {
    max-width: 258px;
  }
  canvas.tall {
    max-width: 194px;
  }
  .editor {
    gap: 10px;
  }
  input,
  textarea {
    font-size: 16px;
  }
  .save {
    padding: 6px 8px;
  }
  .picks {
    gap: 5px;
  }
}
</style>
