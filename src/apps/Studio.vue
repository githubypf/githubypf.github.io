<script setup lang="ts">
import { defineAsyncComponent, ref, watch, shallowRef } from 'vue'
import { Image, Pencil, Camera, Grid2x2, ImageDown } from 'lucide-vue-next'
import { studioRequest, studioLinks, type StudioMode } from '../system'
defineProps<{ active: boolean }>()

const modes = {
  pixel: {
    icon: Image,
    view: defineAsyncComponent(() => import('../studio/Pixelate.vue')),
    label: '像素化',
  },
  draw: { icon: Pencil, label: '手绘' },
  frame: {
    icon: Camera,
    view: defineAsyncComponent(() => import('../studio/frame/Frame.vue')),
    label: '拍立得',
  },
  beads: { icon: Grid2x2, label: '拼豆' },
  compress: {
    icon: ImageDown,
    view: defineAsyncComponent(() => import('../studio/compress/Compress.vue')),
    label: '压缩',
  },
}
const Draw = defineAsyncComponent(() => import('../draw/Draw.vue'))
const Beads = defineAsyncComponent(() => import('../studio/beads/Beads.vue'))
const editor = ref<{ fromDrawing: (source: HTMLCanvasElement) => void }>()
const pending = shallowRef<HTMLCanvasElement>()
function makePattern(canvas: HTMLCanvasElement) {
  pending.value = canvas
  pick('beads')
}
watch(
  [editor, pending],
  ([view, source]) => {
    if (!view || !source) return
    view.fromDrawing(source)
    pending.value = undefined
  },
  { flush: 'post' },
)
const panel = ref<HTMLElement>()
const selected = ref<StudioMode>(studioRequest.value ?? 'pixel')
const seen = ref(new Set([selected.value]))
function pick(id: StudioMode) {
  seen.value.add(id)
  selected.value = id
  panel.value?.parentElement?.scrollTo(0, 0)
}
watch(
  studioRequest,
  (id) => {
    if (!id) return
    pick(id)
    studioRequest.value = undefined
  },
  { immediate: true },
)
</script>
<template>
  <div ref="panel" class="studio">
    <div class="modes" role="group" aria-label="工坊模式">
      <button
        v-for="mode in studioLinks"
        :key="mode.id"
        :data-mode="mode.id"
        :aria-pressed="selected === mode.id"
        :aria-label="mode.title"
        @click="pick(mode.id)"
      >
        <component :is="modes[mode.id].icon" :size="17" />
        <span>{{ mode.title }}</span><span>{{ modes[mode.id].label }}</span>
      </button>
    </div>
    <Draw
      v-if="seen.has('draw')"
      v-show="selected === 'draw'"
      :active="active && selected === 'draw'"
      @pattern="makePattern"
    />
    <Beads
      v-if="seen.has('beads')"
      v-show="selected === 'beads'"
      :active="active && selected === 'beads'"
      ref="editor"
    />
    <template v-for="mode in studioLinks" :key="mode.id">
      <component
        v-if="mode.id !== 'draw' && mode.id !== 'beads' && seen.has(mode.id)"
        :is="modes[mode.id].view"
        v-show="selected === mode.id"
        :active="active && selected === mode.id"
      />
    </template>
  </div>
</template>
<style scoped>
.studio {
  padding: 0 clamp(10px, 2.4cqw, 18px) 16px;
  min-height: 100%;
}
.modes {
  display: flex;
  position: sticky;
  top: 0;
  background: #e2eaf5;
  box-shadow: 0 6px #f6f9ff;
  border-top: 10px solid #f6f9ff;
  border-radius: 0 0 11px 11px;
  margin-bottom: 13px;
  padding: 4px;
  gap: 3px;
  z-index: 5;
}
.modes button {
  min-height: 36px;
  flex: 1;
  border: 1px solid transparent;
  border-radius: 8px;
  font-weight: bold;
  font-size: 14px;
  white-space: nowrap;
}
.modes button:hover {
  background: #f7fcff;
}
.modes button[aria-pressed='true'] {
  background: white;
  border-color: #9bb6d5;
  box-shadow: 0 2px #b1c6df;
}
.modes button span + span {
  display: none;
}
@container (max-width:560px) {
  .modes button {
    flex-direction: column;
    gap: 3px;
    font-size: 12px;
    min-height: 51px;
  }
  .modes button span:first-of-type {
    display: none;
  }
  .modes button span + span {
    display: inline;
  }
}
</style>
