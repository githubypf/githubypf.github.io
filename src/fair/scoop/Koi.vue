<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ kind: number }>()
const inks = [
  ['#fc6447', '#b62d48', '#ffb467'],
  ['#ffd545', '#de7021', '#fffaaf'],
  ['#fff8dd', '#f47d48', '#ff512e'],
  ['#78ecf7', '#3e65bb', '#dffdf6'],
  ['#ff96c3', '#c74271', '#fff6db'],
  ['#514584', '#332d63', '#ffe064'],
]
const ink = computed(() => inks[props.kind])
</script>
<template>
  <svg viewBox="0 0 34 22" shape-rendering="crispEdges" aria-hidden="true">
    <g :fill="ink[0]" stroke="#263354" stroke-width="1.25">
      <g class="tail">
        <path
          v-if="kind % 2"
          d="M20 9h3V6h3V3h5V1h2v6h-2v3h-3v2h3v3h2v6h-2v-2h-5v-3h-3v-3h-3Z"
        />
        <path v-else d="M20 9h3V6h3V4h6v4h-2v6h2v4h-6v-2h-3v-3h-3Z" />
        <path
          stroke="none"
          :fill="ink[2]"
          d="M24 8h2V6h4v1h-3v2h-3Zm0 5h3v2h3v1h-4v-2h-2Z"
        />
      </g>
      <path d="M8 5V2h6v2h2v4H8ZM8 17v3h6v-2h2v-4H8Z" />
      <path d="M2 9h2V6h3V5h9v1h3v2h3v1h2v4h-2v1h-3v2h-3v1H7v-1H4v-3H2Z" />
    </g>
    <path :fill="ink[1]" d="M4 13h3v1h8v-1h5v-2h3v2h-3v1h-2v1h-3v1H7v-1H4Z" />
    <path
      v-if="kind === 2"
      :fill="ink[2]"
      d="M6 6h6v1h2v2h-2v3H9v2H5v-4H4V8h2ZM17 8h3v4h-5v-2h2Z"
    />
    <path
      v-else-if="kind === 5"
      :fill="ink[2]"
      d="M13 6h2v2h2v2h-2v2h-2v-2h-2V8h2ZM17 13h2v1h-2Z"
    />
    <path v-else :fill="ink[2]" d="M11 8h5v1h3v2h-6v-1h-2ZM6 10h3v2H6Z" />
    <path fill="#fffdf3" d="M5 5h4v4H5Zm0 8h4v4H5Zm5-7h4v1h-4Z" />
    <path fill="#231c37" d="M5 5h3v3H5Zm0 9h3v3H5Z" />
    <path fill="#fff" d="M6 5h1v1H6Zm0 9h1v1H6ZM9 8h2v1H9Z" />
  </svg>
</template>
<style scoped>
.tail {
  transform-origin: 22px 11px;
  animation: wriggle 0.45s ease-in-out infinite alternate;
  animation-delay: var(--offset, 0s);
}
@keyframes wriggle {
  from {
    transform: rotate(-13deg);
  }
  to {
    transform: rotate(13deg);
  }
}
</style>
