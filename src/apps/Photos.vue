<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
} from 'lucide-vue-next'
const props = defineProps<{ active: boolean }>()
const originals = import.meta.glob('../photos/*.{png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const thumbs = import.meta.glob('../photos/thumbs/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const titles: Record<string, string> = {
  '01': '双喜',
  '02': '全家福',
  '03': '比个耶',
  '04': '游乐场',
}
const photos = Object.entries(originals)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, url]) => {
    const file = path.split('/').pop()!
    const id = file.replace(/\.[^.]+$/, '')
    return {
      url,
      file,
      title: titles[id] || id,
      thumb: thumbs['../photos/thumbs/' + id + '.webp'] || url,
    }
  })
const index = ref(-1),
  loaded = ref(false),
  failed = ref(false)
const photo = computed(() => photos[index.value])
const album = ref<HTMLDivElement>(),
  back = ref<HTMLButtonElement>()
function show(i: number) {
  if (i === index.value) return
  const opening = index.value < 0
  index.value = i
  loaded.value = false
  failed.value = false
  if (opening) nextTick(() => back.value?.focus({ preventScroll: true }))
}
function step(n: number) {
  show((index.value + n + photos.length) % photos.length)
}
function overview() {
  const last = index.value
  index.value = -1
  nextTick(() => album.value?.querySelectorAll('button')[last]?.focus())
}
function key(e: KeyboardEvent) {
  if (
    !props.active ||
    !photo.value ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    document.querySelector('dialog[open]')
  )
    return
  if (e.key === 'Escape') overview()
  else if (e.key === 'ArrowLeft') step(-1)
  else if (e.key === 'ArrowRight') step(1)
  else return
  e.preventDefault()
}
let start: Touch | undefined
function swipe(e: TouchEvent) {
  const end = e.changedTouches[0]
  if (!start || !end) return
  const dx = end.clientX - start.clientX
  if (
    Math.abs(dx) > 50 &&
    Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5
  )
    step(dx < 0 ? 1 : -1)
  start = undefined
}
onMounted(() => window.addEventListener('keydown', key))
onUnmounted(() => window.removeEventListener('keydown', key))
</script>
<template>
  <div v-if="!photo" class="album" ref="album">
    <header>
      <h2>我的相册</h2>
      <span>{{ photos.length }} 张图片</span>
    </header>
    <div class="prints">
      <button v-for="(item, i) in photos" :key="item.file" @click="show(i)">
        <img :src="item.thumb" :alt="item.title" decoding="async" />
        <span
          ><small>{{ String(i + 1).padStart(2, '0') }}</small
          >{{ item.title }}</span
        >
      </button>
    </div>
  </div>
  <div v-else class="viewer">
    <header>
      <button @click="overview" ref="back"><ArrowLeft :size="17" />相册</button>
      <span aria-live="polite"
        >{{ photo.title }} · {{ index + 1 }} / {{ photos.length }}</span
      >
      <a
        :href="photo.url"
        target="_blank"
        rel="noopener"
        title="打开原图"
        aria-label="打开原图"
        ><ExternalLink :size="17"
      /></a>
      <a
        :href="photo.url"
        :download="photo.file"
        title="下载原图"
        aria-label="下载原图"
        ><Download :size="18"
      /></a>
    </header>
    <div
      class="stage"
      @touchstart.passive="
        start = $event.touches.length === 1 ? $event.touches[0] : undefined
      "
      @touchend.passive="swipe"
    >
      <img v-if="!loaded" :src="photo.thumb" alt="" />
      <img
        :key="photo.url"
        class="original"
        :src="photo.url"
        :alt="photo.title"
        :style="{ opacity: loaded ? 1 : 0 }"
        @load="loaded = true"
        @error="failed = true"
      />
      <small v-if="!loaded">{{
        failed ? '原图加载失败，当前为预览图' : '正在加载原图…'
      }}</small>
    </div>
    <footer>
      <button aria-label="上一张" @click="step(-1)"><ChevronLeft /></button>
      <button
        v-for="(item, i) in photos"
        :key="item.file"
        :aria-pressed="index === i"
        @click="show(i)"
      >
        <img :src="item.thumb" :alt="item.title" />
      </button>
      <button aria-label="下一张" @click="step(1)"><ChevronRight /></button>
    </footer>
  </div>
</template>
<style scoped>
.album,
.viewer {
  height: 100%;
  display: flex;
  flex-direction: column;
  user-select: none;
}
.album {
  background: #fffaf1;
  padding: 16px 20px 20px;
  overflow: auto;
  container-type: size;
}
header,
footer,
.prints button span {
  display: flex;
  align-items: center;
  gap: 12px;
}
h2 {
  font-size: 19px;
  margin: 0;
}
.album header {
  justify-content: space-between;
  margin-bottom: 12px;
}
.album header span {
  font-size: 13px;
  color: #685d5a;
}
.prints {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  min-height: 0;
  margin: 0 auto;
  width: min(100%, calc((100cqh - 145px) * 1.18));
  min-width: min(100%, 420px);
}
.prints button {
  flex-direction: column;
  align-items: stretch;
  border: 2px solid #29334b;
  border-radius: 10px;
  padding: 7px;
  background: white;
  box-shadow: 2px 3px #29334b;
  transition: transform 0.15s;
}
.prints button:hover {
  transform: translateY(-2px);
  background: #ffefca;
}
.prints img {
  width: 100%;
  aspect-ratio: 1.2;
  object-fit: contain;
  background: #f4efe9;
  border-radius: 4px;
}
.prints button span {
  padding: 0 6px 2px;
  font-weight: bold;
  font-size: 14px;
  gap: 10px;
}
.prints small {
  font: 10px var(--pixel);
  color: #ab523d;
}
.viewer {
  background: #182135;
  color: white;
  min-height: 205px;
}
.viewer header {
  padding: 8px 14px;
  font-size: 14px;
}
.viewer header span {
  flex: 1;
  text-align: center;
}
.viewer a,
.viewer button {
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
}
.viewer a {
  width: 28px;
}
.stage {
  position: relative;
  flex: 1;
  touch-action: pan-y pinch-zoom;
  background: #101726;
}
.stage img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.stage small {
  position: absolute;
  bottom: 8px;
  left: 12px;
  background: #141d32cf;
  color: white;
  padding: 2px 9px;
  border-radius: 6px;
}
footer {
  padding: 10px;
  justify-content: center;
  gap: 7px;
}
footer img {
  height: 42px;
  width: 100%;
  object-fit: cover;
  border-radius: 5px;
}
footer button {
  border: 2px solid transparent;
  width: min(14cqw, 58px);
  border-radius: 7px;
  overflow: hidden;
}
footer button[aria-pressed='true'] {
  border-color: #ffdc76;
}
footer button:hover,
.viewer header a:hover,
.viewer header button:hover {
  color: #ffdc76;
}
@container (max-width:480px) {
  .album {
    padding: 15px;
  }
  .prints {
    grid-template-columns: 1fr;
    min-width: 100%;
    gap: 16px;
  }
  .prints img {
    aspect-ratio: auto;
    max-height: 300px;
  }
  .viewer header {
    gap: 6px;
    padding: 6px 10px;
  }
}
</style>
