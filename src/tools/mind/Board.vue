<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Maximize, Minus, Plus, UnfoldVertical } from 'lucide-vue-next'
import { font, layout, type Topic } from './outline'
import { download } from './download'

const props = defineProps<{ root: Topic }>()
const folded = ref(new Set<number>())
const map = computed(() => layout(props.root, folded.value))
const viewport = ref<HTMLDivElement>()
const drawing = ref<SVGSVGElement>()
const scale = ref(1)
const x = ref(0)
const y = ref(0)
const minimum = ref(0.1)
function fit() {
  const view = viewport.value
  if (!view?.clientWidth || !view.clientHeight) return
  const { width, height } = map.value
  scale.value = Math.min(
    1.45,
    view.clientWidth / width,
    view.clientHeight / height,
  )
  minimum.value = Math.min(0.15, scale.value)
  x.value = (view.clientWidth - width * scale.value) / 2
  y.value = (view.clientHeight - height * scale.value) / 2
}
function zoom(
  by: number,
  cx = viewport.value!.clientWidth / 2,
  cy = viewport.value!.clientHeight / 2,
) {
  const next = Math.min(5, Math.max(minimum.value, scale.value * by))
  x.value = cx - ((cx - x.value) * next) / scale.value
  y.value = cy - ((cy - y.value) * next) / scale.value
  scale.value = next
}
function toggle(topic: Topic) {
  if (!topic.children.length) return
  if (folded.value.has(topic.id)) folded.value.delete(topic.id)
  else folded.value.add(topic.id)
}
watch(
  () => props.root,
  () => folded.value.clear(),
)
watch(map, fit)
const resize = new ResizeObserver(fit)
onMounted(() => {
  resize.observe(viewport.value!)
  fit()
})
onUnmounted(() => resize.disconnect())

const touches = new Map<number, PointerEvent>()
let dragged = false
function down(e: PointerEvent) {
  if (e.button !== 0 || touches.size >= 2) return
  ;(e.target as Element).setPointerCapture(e.pointerId)
  dragged = touches.size > 0
  touches.set(e.pointerId, e)
}
function pan(e: PointerEvent) {
  const prev = touches.get(e.pointerId)
  if (!prev) return
  const dx = e.clientX - prev.clientX,
    dy = e.clientY - prev.clientY
  if (!dragged && Math.hypot(dx, dy) < 4) return
  dragged = true
  const other = [...touches.values()].find((t) => t.pointerId !== e.pointerId)
  if (other) {
    const distance = (p: PointerEvent) =>
      Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
    if (distance(prev) > 0) zoomAt(distance(e) / distance(prev), other)
  } else {
    x.value += dx
    y.value += dy
  }
  touches.set(e.pointerId, e)
}
function zoomAt(by: number, point: MouseEvent) {
  const rect = viewport.value!.getBoundingClientRect()
  zoom(by, point.clientX - rect.left, point.clientY - rect.top)
}
function key(e: KeyboardEvent) {
  switch (e.key) {
    case 'ArrowLeft':
      x.value += 30
      break
    case 'ArrowRight':
      x.value -= 30
      break
    case 'ArrowUp':
      y.value += 30
      break
    case 'ArrowDown':
      y.value -= 30
      break
    case '+':
    case '=':
      zoom(1.25)
      break
    case '-':
      zoom(0.8)
      break
    case '0':
      fit()
      break
    default:
      return
  }
  e.preventDefault()
}
function save(format: 'png' | 'svg') {
  return download(drawing.value!, format)
}
defineExpose({ save })
</script>
<template>
  <section class="board">
    <div
      ref="viewport"
      class="viewport"
      tabindex="0"
      aria-label="导图画布，方向键平移，加减缩放，数字零适配"
      @pointerdown="down"
      @pointermove="pan"
      @lostpointercapture="touches.delete($event.pointerId)"
      @pointercancel="touches.delete($event.pointerId)"
      @pointerup="touches.delete($event.pointerId)"
      @wheel.prevent="zoomAt($event.deltaY < 0 ? 1.15 : 1 / 1.15, $event)"
      @keydown="key"
    >
      <div
        class="paper"
        :style="{
          transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')',
        }"
      >
        <svg
          ref="drawing"
          :width="map.width"
          :height="map.height"
          :viewBox="'0 0 ' + map.width + ' ' + map.height"
          :font-family="font"
          font-weight="600"
        >
          <path
            v-for="(edge, i) in map.paths"
            :key="i"
            :d="edge.d"
            :stroke="edge.stroke"
            stroke-width="2.5"
            fill="none"
          />
          <g
            v-for="b in map.boxes"
            :key="b.topic.id"
            :transform="'translate(' + b.x + ',' + b.y + ')'"
            :class="{ branch: b.parent }"
            :role="b.parent ? 'button' : undefined"
            :tabindex="b.parent ? 0 : undefined"
            :aria-expanded="b.parent ? !folded.has(b.topic.id) : undefined"
            :aria-label="b.topic.title"
            @click="!dragged && toggle(b.topic)"
            @keydown.enter.prevent="toggle(b.topic)"
            @keydown.space.prevent="toggle(b.topic)"
          >
            <rect
              :y="-b.h / 2"
              :width="b.w"
              :height="b.h"
              :fill="b.fill"
              :stroke="b.topic.id === root.id ? '#273e60' : b.stroke"
              stroke-width="1.5"
              rx="10"
            />
            <text
              v-for="(line, j) in b.lines"
              :key="j"
              :x="13"
              :y="(j - (b.lines.length - 1) / 2) * 22 + 5.5"
              :font-size="b.size"
              :fill="b.topic.id === root.id ? '#ffffff' : '#20334c'"
              xml:space="preserve"
            >
              {{ line }}
            </text>
            <g v-if="b.parent" :transform="'translate(' + (b.w - 15) + ' 0)'">
              <circle r="8" fill="#ffffff" />
              <path
                :d="folded.has(b.topic.id) ? 'M-4 0h8M0-4v8' : 'M-4 0h8'"
                stroke="#273e60"
                stroke-width="2"
                stroke-linecap="round"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
    <div class="map-bar">
      <button
        title="缩小"
        aria-label="缩小"
        :disabled="scale <= minimum"
        @click="zoom(0.8)"
      >
        <Minus :size="16" />
      </button>
      <output>{{ Math.max(1, Math.round(scale * 100)) }}%</output>
      <button
        title="放大"
        aria-label="放大"
        :disabled="scale >= 5"
        @click="zoom(1.25)"
      >
        <Plus :size="16" />
      </button>
      <span></span>
      <button @click="fit"><Maximize :size="14" />适配</button>
      <button :disabled="!folded.size" @click="folded.clear()">
        <UnfoldVertical :size="14" />全部展开
      </button>
    </div>
  </section>
</template>
<style scoped>
.board {
  display: flex;
  flex-direction: column;
  height: clamp(335px, 52cqw, 525px);
  border: 1px solid #b6c6d9;
  border-radius: 10px;
  background: white;
  overflow: hidden;
}
.viewport {
  position: relative;
  flex: 1;
  overflow: clip;
  user-select: none;
  touch-action: none;
  cursor: grab;
  background: radial-gradient(circle, #d5deed 1px, transparent 1.2px) 0 0 / 16px
    16px;
}
.viewport:active {
  cursor: grabbing;
}
.viewport:focus-visible {
  outline: 2px solid #76aae0;
  outline-offset: -2px;
}
.paper {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}
.branch {
  cursor: pointer;
}
.branch:hover > rect,
.branch:focus-visible > rect {
  stroke-width: 3px;
}
.map-bar {
  display: flex;
  align-items: center;
  padding: 2px 6px;
  border-top: 1px solid #d5deea;
}
.map-bar span {
  flex: 1;
}
.map-bar button {
  gap: 4px;
  border-radius: 6px;
  min-width: 31px;
  height: 34px;
  padding: 0 7px;
  white-space: nowrap;
}
.map-bar button:hover:not(:disabled) {
  background: #e6effc;
}
output {
  text-align: center;
  min-width: 42px;
  font-size: 12px;
}
@container (max-width: 590px) {
  .board {
    height: clamp(245px, 100dvh - 420px, 380px);
  }
  .wide .board {
    height: clamp(290px, 100dvh - 240px, 570px);
  }
}
@container (max-width: 350px) {
  .map-bar {
    padding-inline: 3px;
  }
  .map-bar button {
    padding: 0 4px;
    font-size: 12px;
  }
  .map-bar button:nth-last-child(-n + 2) svg {
    display: none;
  }
}
</style>
