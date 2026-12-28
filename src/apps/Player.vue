<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Music2, RotateCcw } from 'lucide-vue-next'
import { windows, focusApp } from '../system'
import { closeApp } from '../desktop'
import { toast } from '../context'
const frame = ref<HTMLIFrameElement>(),
  ready = ref(false),
  failed = ref(false),
  version = ref(0)
function receive(e: MessageEvent) {
  if (
    e.origin !== location.origin ||
    e.source !== frame.value?.contentWindow ||
    !windows.music
  )
    return
  switch (e.data?.player) {
    case 'ready':
      failed.value = false
      ready.value = true
      break
    case 'error':
      failed.value = true
      break
    case 'focus':
      focusApp('music')
      break
    case 'minimize':
      windows.music.hidden = true
      break
    case 'close':
      closeApp('music')
      break
  }
}
function add(files: FileList | null) {
  const audios = Array.from(files || []).filter(
    (f) =>
      f.type.startsWith('audio/') || /\.(mp3|wav|flac|ogg|m4a)$/i.test(f.name),
  )
  if (!audios.length) {
    toast('请选择本地音频文件')
    return
  }
  frame.value?.contentWindow?.postMessage({ files: audios }, location.origin)
}
function select(e: Event) {
  const input = e.target as HTMLInputElement
  add(input.files)
  input.value = ''
}
let timer: number
function reset() {
  ready.value = false
  failed.value = false
  version.value++
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (!ready.value) failed.value = true
  }, 20000)
}
onMounted(() => {
  window.addEventListener('message', receive)
  reset()
})
onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('message', receive)
})
</script>
<template>
  <div
    class="deck"
    @dragover.prevent
    @drop.prevent="add($event.dataTransfer?.files || null)"
  >
    <div class="top">
      <label class="btn primary"
        ><Music2 :size="16" />添加音乐<input
          type="file"
          multiple
          hidden
          accept="audio/*"
          :disabled="!ready"
          @change="select"
      /></label>
      <button class="btn" title="重置播放器（清空当前歌单）" @click="reset">
        <RotateCcw :size="16" />重置
      </button>
    </div>
    <iframe
      v-if="version"
      ref="frame"
      :key="version"
      src="./player.html"
      title="Webamp 本地播放器"
      allow="autoplay"
    ></iframe>
    <p v-if="!ready">
      {{ failed ? '播放器加载失败，请点击重置' : '正在加载 Webamp…' }}
    </p>
    <p v-else>选择或拖入本地音频 · 最小化后继续播放</p>
  </div>
</template>
<style scoped>
.deck {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100%;
  background:
    radial-gradient(#41516a 1px, transparent 1px) 0 0/14px 14px,
    #222c42;
  padding: 14px 0;
  gap: 8px;
  justify-content: center;
}
.top {
  display: flex;
  justify-content: space-between;
  width: min(275px, 95%);
}
.btn {
  font-size: 14px;
  cursor: pointer;
}
iframe {
  width: 100%;
  border: 0;
  height: 375px;
}
p {
  font-size: 12px;
  color: #dfeafa;
  margin: 0;
}
</style>
