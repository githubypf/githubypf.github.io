<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { Maximize, Minus, PanelLeft, Plus } from 'lucide-vue-next'
import { font, type Diagram } from './diagram'

const props = defineProps<{ data: Diagram; wide: boolean }>()
defineEmits<{ toggle: [] }>()
const colors = [
  ['#cbf3df', '#237b5c'],
  ['#ffecb3', '#aa6221'],
  ['#dae8ff', '#396cab'],
  ['#e7dfff', '#7654ac'],
  ['#ffdfeb', '#ae5075'],
]
const svg = ref<SVGSVGElement>()
const viewport = ref<HTMLDivElement>()
const scale = ref(1)
const minimum = ref(0.1)
function fit() {
  const el = viewport.value
  if (!el?.clientWidth || !el.clientHeight) return
  scale.value = Math.min(
    1.6,
    el.clientWidth / props.data.width,
    el.clientHeight / props.data.height,
  )
  minimum.value = Math.min(0.15, scale.value)
  el.scrollTo(0, 0)
}
async function zoom(by: number) {
  const view = viewport.value!
  const x = (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth
  const y = (view.scrollTop + view.clientHeight / 2) / view.scrollHeight
  scale.value = Math.max(minimum.value, Math.min(5, scale.value * by))
  await nextTick()
  view.scrollTo(
    view.scrollWidth * x - view.clientWidth / 2,
    view.scrollHeight * y - view.clientHeight / 2,
  )
}
function drag(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  const view = viewport.value!
  const left = view.scrollLeft,
    top = view.scrollTop
  view.setPointerCapture(e.pointerId)
  view.onpointermove = (p) =>
    view.scrollTo(left + e.clientX - p.clientX, top + e.clientY - p.clientY)
  view.onlostpointercapture = () => {
    view.onpointermove = null
  }
}
const resize = new ResizeObserver(fit)
onMounted(() => {
  resize.observe(viewport.value!)
  fit()
})
watch(() => props.data, fit)
onUnmounted(() => resize.disconnect())
defineExpose({ svg })
</script>
<template>
  <section class="preview" :class="{ expanded: wide }">
    <div
      class="viewport"
      tabindex="0"
      ref="viewport"
      @pointerdown="drag"
      aria-label="图表预览，可放大后拖动查看"
    >
      <div
        class="paper"
        :style="{
          width: data.width * scale + 'px',
          height: data.height * scale + 'px',
        }"
      >
        <svg
          ref="svg"
          :width="data.width"
          :height="data.height"
          :viewBox="'0 0 ' + data.width + ' ' + data.height"
          :font-family="font"
          font-size="15"
          font-weight="600"
          text-anchor="middle"
          fill="#24354c"
        >
          <path
            v-for="line in data.lifelines"
            :key="line"
            :d="line"
            stroke="#92a5bd"
            stroke-width="1.75"
            stroke-dasharray="5 5"
          />
          <g v-for="(edge, i) in data.links" :key="i" class="edge">
            <path
              :d="edge.d"
              stroke="#4b637d"
              :stroke-dasharray="edge.dashed ? '6 4' : undefined"
              stroke-width="2"
              fill="none"
              stroke-linejoin="round"
            />
            <path :d="edge.head" fill="#4b637d" />
          </g>
          <text
            v-for="(edge, i) in data.links"
            :key="'label' + i"
            :x="edge.x"
            :y="edge.y + 5"
            paint-order="stroke"
            stroke="#ffffff"
            stroke-width="7"
            stroke-linejoin="round"
            font-size="14"
          >
            {{ edge.title }}
          </text>
          <g
            v-for="(box, i) in data.boxes"
            :key="'shape' + i"
            class="shape"
            :transform="'translate(' + box.x + ',' + box.y + ')'"
          >
            <g
              :fill="colors[box.color][0]"
              :stroke="colors[box.color][1]"
              stroke-width="1.8"
            >
              <polygon
                v-if="box.shape === 'decision'"
                :points="`0,${-box.h / 2} ${box.w / 2},0 0,${box.h / 2} ${-box.w / 2},0`"
                stroke-linejoin="round"
              />
              <rect
                v-else
                :x="-box.w / 2"
                :y="-box.h / 2"
                :width="box.w"
                :height="box.h"
                :rx="box.shape === 'pill' ? box.h / 2 : 8"
              />
            </g>
            <text
              v-for="(line, j) in box.text"
              :key="j"
              :y="(j - (box.text.length - 1) / 2) * 21 + 5.5"
            >
              {{ line }}
            </text>
          </g>
        </svg>
      </div>
    </div>
    <div class="zoom">
      <button
        aria-label="缩小"
        title="缩小"
        @click="zoom(0.8)"
        :disabled="scale <= minimum"
      >
        <Minus :size="16" />
      </button>
      <output>{{ Math.max(1, Math.round(scale * 100)) }}%</output>
      <button
        aria-label="放大"
        title="放大"
        @click="zoom(1.25)"
        :disabled="scale >= 5"
      >
        <Plus :size="16" />
      </button>
      <button class="fit" @click="fit"><Maximize :size="14" />适配</button>
      <button class="expand" @click="$emit('toggle')">
        <PanelLeft :size="14" />{{ wide ? '编辑文本' : '收起编辑' }}
      </button>
    </div>
  </section>
</template>
<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: clamp(355px, 53cqw, 500px);
  background: white;
  border: 1px solid #b6c6d9;
  border-radius: 10px;
  overflow: hidden;
}
.viewport {
  display: flex;
  flex: 1;
  overflow: auto;
  user-select: none;
  cursor: grab;
  background: radial-gradient(circle, #d5deed 1px, transparent 1.2px) 0 0/16px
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
  flex: none;
  margin: auto;
}
.paper svg {
  display: block;
  width: 100%;
  height: 100%;
}
.zoom {
  display: flex;
  align-items: center;
  padding: 2px 6px;
  border-top: 1px solid #d5deea;
}
.zoom button {
  min-width: 32px;
  height: 34px;
  gap: 4px;
  padding: 0 7px;
  border-radius: 6px;
}
.zoom button:hover:not(:disabled) {
  background: #e6effc;
}
.zoom .fit {
  margin-left: auto;
}
output {
  font-size: 12px;
  min-width: 42px;
  text-align: center;
}
@container (max-width:610px) {
  .preview {
    height: clamp(273px, 100dvh - 425px, 430px);
  }
  .preview.expanded {
    height: clamp(305px, 100dvh - 236px, 615px);
  }
}
@container (max-width:300px) {
  .zoom button {
    padding: 0 4px;
  }
  .zoom .expand svg {
    display: none;
  }
}
</style>
