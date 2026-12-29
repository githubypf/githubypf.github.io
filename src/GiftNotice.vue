<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { X, ChevronRight } from 'lucide-vue-next'
import { prefs, openApp } from './system'
import { rewards } from './rewards'
import { previewGift } from './wardrobe/outfit'

const gift = ref('')
let timer: number
function close() {
  clearTimeout(timer)
  gift.value = ''
}
function open() {
  previewGift.value = rewards.value.find((r) => r.name === gift.value)?.id ?? ''
  close()
  openApp('wardrobe')
}
watch(rewards, (list, previous) => {
  if (!prefs.petHints) return
  const fresh = list.find(
    (item) =>
      item.unlocked &&
      previous.some((old) => old.id === item.id && !old.unlocked),
  )
  if (!fresh) return
  close()
  gift.value = fresh.name
  timer = window.setTimeout(close, 5500)
})
onUnmounted(close)
</script>
<template>
  <div v-if="gift" class="gift-notice" role="status">
    <button @click="open">
      <Pixel name="wardrobe" />解锁了{{ gift }} · 去试戴<ChevronRight
        :size="16"
      />
    </button>
    <button aria-label="关闭礼物提醒" @click="close"><X :size="16" /></button>
  </div>
</template>
<style scoped>
.gift-notice {
  position: fixed;
  z-index: 99996;
  bottom: 84px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  white-space: nowrap;
  border: 2px solid #342642;
  box-shadow: 0 3px #342642;
  border-radius: 12px;
  background: #ffe4a3;
  color: #482121;
  font-weight: bold;
  font-size: 13px;
  overflow: hidden;
}
button {
  padding: 6px 9px;
  gap: 5px;
  min-height: 40px;
  border-radius: 8px;
}
button:hover {
  background: #fff1ca;
}
button + button {
  border-left: 1px solid #b57849;
  border-radius: 0;
}
.pixel {
  width: 26px;
  height: 26px;
}
@media (max-width: 699px), (max-height: 499px) {
  .gift-notice {
    bottom: max(16px, env(safe-area-inset-bottom));
  }
}
</style>
