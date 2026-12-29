<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  closed?: boolean
  dx?: number
  dy?: number
  coat?: number
}>()
const coats = [
  { fur: '#efa046', shade: '#c26a32', light: '#ffc86b', brow: '#fff1be' },
  { fur: '#464355', shade: '#302c3c', light: '#676174', brow: '#ffbf73' },
  { fur: '#fff1d2', shade: '#deb58a', light: '#fffdf1', brow: '#e8a96a' },
]
const color = computed(() => coats[props.coat ?? 0] ?? coats[0])
</script>

<template>
  <svg
    viewBox="0 0 42 42"
    shape-rendering="crispEdges"
    aria-hidden="true"
    fill="#422933"
  >
    <!-- Curled tail -->
    <g class="tail">
      <path d="M27 27h2v-3h3v-2h6v1h2v2h1v3h1v5h-1v3h-2v2h-4v1h-8Z" />
      <path
        :fill="color.shade"
        d="M29 28h2v-3h2v-1h5v2h1v2h1v6h-2v2h-4v1h-5Z"
      />
      <path :fill="color.fur" d="M30 28h1v-3h2v-1h5v2h1v2h1v4h-1v2h-2v1h-6Z" />
      <path fill="#fff5da" d="M30 28h1v-3h2v-1h5v2h1v2h-2v-1h-3v2h1v2h-5Z" />
      <path d="M31 31h5v-2h-2v-2h3v1h1v3h-1v1h-2v1h-4Z" />
    </g>
    <!-- Hind legs and bib -->
    <path d="M8 26h20v4h2v2h2v3h1v4h-2v1H5v-1H3v-4h1v-3h2v-2h2Z" />
    <path :fill="color.shade" d="M9 29h18v2h2v3h2v4H5v-4h2v-3h2Z" />
    <path :fill="color.fur" d="M10 29h16v3h2v4H7v-3h2v-2h1Z" />
    <path fill="#edc58e" d="M11 30h14v8H11ZM5 36h5v2H5Zm21 0h5v2h-5Z" />
    <path fill="#fff5da" d="M14 30h8v8h-8Z" />
    <g
      v-for="side in [1, -1]"
      :key="side"
      :transform="side === -1 ? 'translate(36) scale(-1 1)' : ''"
    >
      <path d="M9 31h2v4h5v-2h1v3h1v5H9v-1H8v-4h1Z" />
      <path :fill="color.fur" d="M11 31h5v7h-5Z" />
      <path fill="#edc58e" d="M10 36h1v-1h5v1h1v3h-7Z" />
      <path fill="#fff8e4" d="M11 36h1v-1h4v3h-5Z" />
      <path fill="#cf9668" d="M12 38h1v1h-1Zm3 0h1v1h-1Z" />
    </g>
    <!-- Neck scarf -->
    <path
      d="M7 25h23v2h3v2h-1v2h-3v3h-3v-1h-2v-2h-2v1h-2v2h-4v-2h-2v-1h-4v-1H8v-2H7Z"
    />
    <path fill="#b52439" d="M9 26h18v3h-5v1h-2v2h-4v-2h-3v-1H9Z" />
    <path
      fill="#fa4745"
      d="M10 27h14v2h-4v1h-5v-1h-5Zm16 1h2v4h-2Zm3-1h2v2h-2Z"
    />
    <path fill="#ffda67" d="M17 29h2v2h-2Z" />
    <!-- Ears and face -->
    <path
      d="M5 13V5H6V3H7V1H11V2H13V4H15V6H21V4H23V2H25V1H29V3H30V5H31V13H32V15H33V17H34V23H33V25H31V27H28V28H8V27H5V25H3V23H2V17H3V15H4V13Z"
    />
    <path
      :fill="color.shade"
      d="M7 14V5H8V3H11V4H12V6H14V8H22V6H24V4H25V3H28V5H29V14H30V16H31V18H32V23H31V24H29V25H26V26H10V25H7V24H5V23H4V18H5V16H6V14Z"
    />
    <path
      :fill="color.fur"
      d="M7 14V5H8V3H11V4H12V6H14V8H22V6H24V4H25V3H28V5H29V14H30V16H31V20H29V22H7V21H4V18H5V16H6V14Z"
    />
    <path
      :fill="color.light"
      d="M7 12V5H8V3H11V4H9V6H8V12ZM12 10V9H14V8H22V9H18V10ZM22 7H24V5H25V4H27V5H26V6H25V7H24V8H22Z"
    />
    <path
      fill="#efb584"
      d="M4 20h6v2h16v-2h6v3h-1v1h-2v1h-3v1H10v-1H7v-1H5v-1H4Z"
    />
    <path
      fill="#fff5da"
      d="M4 19h4v1h4v-1h2v-1h2v-1h4v1h2v1h2v1h4v-1h3v4h-2v1h-3v1H10v-1H7v-1H5v-1H4Z"
    />
    <g
      v-for="side in [1, -1]"
      :key="'ear' + side"
      :transform="side === -1 ? 'translate(36) scale(-1 1)' : ''"
    >
      <path fill="#a55341" d="M8 12V6h2v1h1v2h1v1h-2v1H9v1Z" />
      <path fill="#ffab87" d="M8 11V8h2v2H9v1Z" />
      <path :fill="color.brow" d="M10 13v-1h1v-1h3v2Z" />
      <path fill="#ff967e" d="M6 20h4v2H6Z" />
    </g>
    <g fill="#281e2a">
      <path
        v-if="closed"
        d="M8 18v-2h1v-1h4v1h1v2h-2v-1h-2v1Zm14 0v-2h1v-1h4v1h1v2h-2v-1h-2v1Z"
      />
      <g v-else :transform="'translate(' + (dx ?? 0) + ' ' + (dy ?? 0) + ')'">
        <path
          v-for="x in [9, 23]"
          :key="x"
          :transform="'translate(' + x + ' 14)'"
          d="M0 1h1V0h2v1h1v4H3v1H1V5H0Z"
        />
        <path fill="#fff" d="M10 15h2v2h-2Zm14 0h2v2h-2Z" />
      </g>
      <path
        d="M16 18h4v2h-1v1h2v-1h1v2h-1v1h-1v2h-4v-2h-1v-1h-1v-2h1v1h2v-1h-1Z"
      />
      <path fill="#ff7c84" d="M17 22h2v2h-2Z" />
    </g>
  </svg>
</template>

<style scoped>
.tail {
  transform-origin: 72% 83%;
  animation: wag 1.65s ease-in-out infinite;
}
@keyframes wag {
  50% {
    transform: rotate(-12deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tail {
    animation: none;
  }
}
</style>
