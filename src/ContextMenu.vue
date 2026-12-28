<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch, computed } from 'vue'
import { ChevronRight, ChevronLeft, Check } from 'lucide-vue-next'
import { popup, notice, type Entry } from './context'
const panel = ref<HTMLElement>(),
  sub = ref<Entry>()
const pos = ref({ left: '0px', top: '0px' })
const items = computed(() => sub.value?.children || popup.value?.items)
let origin: HTMLElement | null = null
function close() {
  popup.value = undefined
}
function outside(e: Event) {
  if (!panel.value?.contains(e.target as Node)) close()
}
function run(item: Entry) {
  if (item.children) {
    sub.value = item
    return
  }
  close()
  item.action?.()
}
function place() {
  const el = panel.value,
    p = popup.value
  if (!el || !p) return
  pos.value = {
    left: Math.max(8, Math.min(p.x, innerWidth - el.offsetWidth - 8)) + 'px',
    top: Math.max(8, Math.min(p.y, innerHeight - el.offsetHeight - 8)) + 'px',
  }
  el.scrollTop = 0
  el.querySelector('button')?.focus({ preventScroll: true })
}
watch(popup, (p) => {
  sub.value = undefined
  if (p) origin = document.activeElement as HTMLElement
  nextTick(place)
})
watch(sub, () => nextTick(place))
function key(e: KeyboardEvent) {
  const buttons = Array.from(panel.value!.querySelectorAll('button'))
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (e.key === 'Escape') {
    close()
    origin?.focus()
  } else if (e.key === 'ArrowLeft') sub.value = undefined
  else if (e.key === 'ArrowRight' && buttons[i]?.hasAttribute('aria-haspopup'))
    buttons[i].click()
  else if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key))
    buttons[
      (i + (e.shiftKey || e.key === 'ArrowUp' ? -1 : 1) + buttons.length) %
        buttons.length
    ].focus()
  else return
  e.preventDefault()
}
onMounted(() => {
  window.addEventListener('pointerdown', outside, true)
  window.addEventListener('resize', close)
  window.addEventListener('blur', close)
  document.addEventListener('scroll', outside, true)
})
onUnmounted(() => {
  window.removeEventListener('pointerdown', outside, true)
  window.removeEventListener('resize', close)
  window.removeEventListener('blur', close)
  document.removeEventListener('scroll', outside, true)
})
</script>
<template>
  <div
    v-if="popup"
    role="menu"
    class="ctx"
    ref="panel"
    :style="pos"
    @pointerdown.stop
    @contextmenu.prevent
    @keydown.stop="key"
  >
    <button v-if="sub" class="back" @click="sub = undefined">
      <ChevronLeft />{{ sub.label }}
    </button>
    <template v-for="item in items" :key="item.label">
      <hr v-if="item.line" />
      <button
        role="menuitem"
        :aria-haspopup="item.children ? 'menu' : undefined"
        @click="run(item)"
      >
        <Check v-if="item.checked" /><component
          v-else-if="item.icon"
          :is="item.icon"
        /><i v-else /> {{ item.label }}<span class="space"></span
        ><small v-if="item.hint">{{ item.hint }}</small
        ><ChevronRight v-if="item.children" />
      </button>
    </template>
  </div>
  <div v-if="notice" role="status" class="toast">{{ notice }}</div>
</template>
<style scoped>
.ctx,
.toast {
  position: fixed;
  z-index: 200010;
  background: rgba(251, 253, 255, 0.94);
  border: 1.5px solid #253753;
  border-radius: 13px;
  box-shadow:
    3px 4px #172e5352,
    0 12px 40px #173a6136;
  backdrop-filter: blur(20px);
  animation: open 0.12s ease-out;
}
.ctx {
  padding: 6px;
  width: min(224px, 94vw);
  max-height: calc(100dvh - 16px);
  overflow: auto;
  overscroll-behavior: contain;
}
.ctx button {
  display: flex;
  width: 100%;
  padding: 8px 10px;
  justify-content: start;
  gap: 11px;
  font-size: 14px;
  font-weight: 500;
  min-height: 36px;
  border-radius: 7px;
  outline: none;
}
.ctx button:hover,
.ctx button:focus-visible {
  background: #d2e8ff;
  color: #154478;
}
.ctx .back {
  background: #e8eef8;
  margin-bottom: 5px;
  font-weight: bold;
}
hr {
  border: none;
  border-top: 1px solid #24395524;
  margin: 5px 8px;
}
.ctx svg,
i {
  width: 17px;
  height: 17px;
  color: #425b80;
}
.toast {
  bottom: 16%;
  left: 0;
  right: 0;
  width: fit-content;
  margin: auto;
  padding: 9px 18px;
  font-size: 14px;
  pointer-events: none;
}
@media (pointer: coarse) {
  .ctx button {
    min-height: 43px;
  }
}
</style>
