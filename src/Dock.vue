<script setup lang="ts">
import { ref } from 'vue'
import { appMenu, dock } from './desktop'
import { vContext } from './context'
import { windows } from './system'

const emit = defineEmits<{ launch: [id: string] }>()
const shell = ref<HTMLElement>()
const hint = ref<{ label: string; x: number }>()

function launch(id: string) {
  hint.value = undefined
  emit('launch', id)
}

// Keep the tooltip outside the clipping area of the horizontal scroller.
function show(button: HTMLElement) {
  const nav = shell.value!.getBoundingClientRect()
  const rect = button.getBoundingClientRect()
  const center = rect.left + rect.width / 2
  hint.value = {
    label: button.getAttribute('aria-label')!,
    x: Math.max(54, Math.min(innerWidth - 54, center)) - nav.left,
  }
}
function hover(e: PointerEvent) {
  if (e.pointerType !== 'touch') show(e.currentTarget as HTMLElement)
}
function focus(e: FocusEvent) {
  const button = e.currentTarget as HTMLElement
  if (button.matches(':focus-visible')) show(button)
}
function scroll(e: Event) {
  const rail = e.currentTarget as HTMLElement
  const focused = rail.querySelector<HTMLElement>('button:focus-visible')
  if (focused && focused.offsetWidth) show(focused)
  else hint.value = undefined
}
function wheel(e: WheelEvent) {
  const rail = e.currentTarget as HTMLElement
  if (e.ctrlKey || e.deltaX || rail.scrollWidth <= rail.clientWidth) return
  e.preventDefault()
  rail.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 18 : 1)
}
function step(e: KeyboardEvent) {
  const rail = e.currentTarget as HTMLElement
  const buttons = Array.from(rail.querySelectorAll('button'))
  const i = buttons.indexOf(e.target as HTMLButtonElement)
  const to = {
    ArrowRight: i + 1,
    ArrowLeft: i - 1,
    Home: 0,
    End: buttons.length - 1,
  }[e.key]
  if (i < 0 || to === undefined) return
  e.preventDefault()
  buttons[(to + buttons.length) % buttons.length].focus()
}
</script>
<template>
  <nav v-if="dock.length" ref="shell" class="dock" aria-label="程序坞">
    <div class="dock-rail" @wheel="wheel" @scroll="scroll" @keydown="step">
      <button
        v-for="a in dock"
        :key="a.id"
        :aria-label="a.title"
        v-context="() => appMenu(a.id, true)"
        :class="{ running: windows[a.id] }"
        @pointerenter="hover"
        @pointerleave="hint = undefined"
        @focus="focus"
        @blur="hint = undefined"
        @click="launch(a.id)"
      >
        <Pixel :name="a.icon" />
      </button>
    </div>
    <span v-if="hint" aria-hidden="true" :style="{ left: hint.x + 'px' }">{{
      hint.label
    }}</span>
  </nav>
</template>
