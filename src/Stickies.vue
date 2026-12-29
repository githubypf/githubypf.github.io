<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import {
  desk,
  selectedNote,
  colors,
  removeNote,
  desktopError,
  type Note,
} from './desktop'
import { mobile, prefs } from './system'
import { vContext, type Entry } from './context'
import { Trash2, Palette } from 'lucide-vue-next'
const w = ref(innerWidth),
  h = ref(innerHeight)
function resize() {
  w.value = innerWidth
  h.value = innerHeight
}
onMounted(() => window.addEventListener('resize', resize))
onUnmounted(() => window.removeEventListener('resize', resize))
const clamp = (v: number, max: number, min = 12) =>
  Math.min(max, Math.max(min, v))
function place(n: Note, i: number) {
  return {
    left:
      clamp(
        n.x ??
          w.value * 0.96 -
            215 -
            ((234 * Math.floor(i / 3)) % Math.max(1, w.value - 280)),
        w.value - 230,
      ) + 'px',
    top: clamp(n.y ?? h.value * 0.12 + 195 * (i % 3), h.value - 190, 66) + 'px',
    '--paper': n.color,
  }
}
function move(e: PointerEvent, n: Note) {
  if (e.button !== 0) return
  const el = e.currentTarget as HTMLElement
  const x = el.offsetLeft,
    y = el.offsetTop
  el.setPointerCapture(e.pointerId)
  el.onpointermove = (p) => {
    n.x = clamp(x + p.clientX - e.clientX, w.value - 230)
    n.y = clamp(y + p.clientY - e.clientY, h.value - 190, 66)
  }
  el.onlostpointercapture = () => (el.onpointermove = null)
}
function noteMenu(n: Note): Entry[] {
  return [
    {
      label: '便签颜色',
      icon: Palette,
      children: colors.map((c, i) => ({
        label: ['奶黄', '珊瑚', '薄荷', '天蓝', '丁香'][i],
        checked: n.color === c,
        action: () => (n.color = c),
      })),
    },
    {
      label: '删除便签',
      icon: Trash2,
      line: true,
      action: () => removeNote(n),
    },
  ]
}
</script>
<template>
  <template v-if="prefs.note && !mobile">
    <div class="stickies">
      <div
        v-for="(n, i) in desk.notes"
        :key="n.id"
        class="sticky"
        :class="{ front: selectedNote === n.id }"
        :style="place(n, i)"
        @pointerdown="selectedNote = n.id"
        @pointerdown.self="move($event, n)"
        v-context="() => noteMenu(n)"
        title="拖动边缘移动 · 右键更换颜色"
      >
        <textarea
          aria-label="桌面便签"
          v-model="n.text"
          spellcheck="false"
          placeholder="写点什么…"
          @contextmenu.stop
          @pointerdown.stop="selectedNote = n.id"
          title="编辑便签"
        ></textarea>
        <button
          title="换个颜色"
          @click="
            n.color = colors[(colors.indexOf(n.color) + 1) % colors.length]
          "
        >
          <svg width="26" viewBox="0 0 11 10" shape-rendering="crispEdges">
            <path
              fill="#ed5d54"
              d="M1 1H5V2H6V1H10V2H11V5H10V6H9V7H8V8H7V9H6V10H5V9H4V8H3V7H2V6H1V5H0V2H1Z"
            />
            <path fill="#fff3bc" d="M2 2H4V3H2V4H1V3H2Z" />
          </svg>
        </button>
        <small v-if="desktopError">未保存</small>
      </div>
    </div>
  </template>
</template>
<style scoped>
.stickies {
  position: absolute;
  inset: 0;
  pointer-events: none;
  isolation: isolate;
}
.sticky {
  right: auto;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  background:
    repeating-linear-gradient(transparent 0 29px, #ab90562b 29px 30px) 0 29px,
    var(--paper);
}
.sticky:active {
  cursor: grabbing;
}
.front {
  z-index: 1;
}
.sticky button {
  position: absolute;
  bottom: 10px;
  right: 14px;
  padding: 4px;
  transform: rotate(-12deg);
}
.sticky button svg {
  position: static;
  transform: none;
}
.sticky button:hover {
  scale: 1.16;
}
textarea {
  touch-action: auto;
}
</style>
