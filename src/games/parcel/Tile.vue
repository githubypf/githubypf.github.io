<script setup lang="ts">
import { computed } from 'vue'
const p = defineProps<{ kind: string; index: number; done?: boolean }>()
const colors = [
  ['#d84757', '#ff8a78'],
  ['#2870bc', '#6ec6fb'],
  ['#bb691a', '#ffc74d'],
]
const id = computed(() =>
  Math.max(0, 'ABC'.indexOf(p.kind.toUpperCase()), '123'.indexOf(p.kind)),
)
const tint = computed(() => colors[id.value])
const symbol = [
  'M1 3h2V1h3v2h2V1h3v2h2v5h-2v2H9v2H5v-2H3V8H1Z',
  'M6 0h2v2h2v2h2v2h2v2h-2v2h-2v2H8v2H6v-2H4v-2H2V8H0V6h2V4h2V2h2Z',
  'M6 0h2v2h1v3h5v2h-2v2h-2v2h1v3H9v-2H5v2H3v-3h1V9H2V7H0V5h5V2h1Z',
]
</script>
<template>
  <svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    <g v-if="kind === '~'">
      <path fill="#388ca8" d="M0 0h32v32H0Z" />
      <path fill="#68c9ce" d="M0 3h32v29H0Z" />
      <path
        fill="#b3eee0"
        d="M4 8h7v1H4Zm7 2h7v2h-7Zm11 9h7v1h-7ZM2 26h8v1H2Z"
      />
      <g v-if="index % 2">
        <path fill="#2a9777" d="M8 13h12v2h4v7H12v-2H8Z" />
        <path fill="#85ce55" d="M8 12h12v2h4v5H14v-2H8Z" />
        <path fill="#fff3ca" d="M12 9h2v2h2V8h2v3h2V9h2v5h-2v2h-6v-2h-2Z" />
        <path fill="#ff906e" d="M15 12h4v3h-4Z" />
      </g>
    </g>
    <g v-else-if="kind === '#'">
      <path fill="#85bf5f" d="M0 0h32v32H0Z" />
      <path fill="#426c45" d="M4 26h24v4H4Z" />
      <path fill="#654331" d="M12 20h8v10h-8Z" />
      <path fill="#b5743c" d="M14 21h3v7h-3Z" />
      <path fill="#235946" d="M1 10h3V6h4V2h16v4h4v5h3v12h-4v3H5v-3H1Z" />
      <path
        fill="#399051"
        d="M3 11h3V6h4V3h12v4h5v5h2v8h-4v3h-8v-2h-6v2H6v-3H3Z"
      />
      <path
        :fill="index % 3 ? '#7fc344' : '#55b87f'"
        d="M3 11h3V6h4V3h12v4h5v5h2v4h-5v-2h-4v4h-9v-3H6v3H3Z"
      />
      <path fill="#cfeb69" d="M6 10V7h5V4h9v2h-6v2h-4v3H6Zm7 2h4v2h-4Z" />
      <path v-if="index % 2" fill="#ff9065" d="M7 15h4v4H7Zm13-5h4v4h-4Z" />
    </g>
    <g v-else-if="'ABC'.includes(kind)">
      <path
        fill="#603a37"
        d="M3 12h26v18H3ZM1 11h3V8h3V5h4V2h10v3h4v3h3v3h3v5H1Z"
      />
      <path fill="#ffedb9" d="M5 15h22v12H5Z" />
      <path :fill="tint[0]" d="M3 12h3V9h3V6h4V4h6v2h4v3h3v3h3v2H3Z" />
      <path :fill="tint[1]" d="M3 12h3V9h3V6h4V4h6v2h-6v2h-3v3H7v2H3Z" />
      <path fill="#8a493e" d="M12 18h8v11h-8ZM6 18h4v6H6Zm16 0h4v6h-4Z" />
      <path fill="#ffbf4c" d="M7 19h2v4H7Zm16 0h2v4h-2Zm-6 4h2v2h-2Z" />
      <path
        :d="symbol[id]"
        fill="#fff9db"
        transform="translate(11 5) scale(.7)"
      />
    </g>
    <g v-else-if="'123'.includes(kind)">
      <path fill="#70462d55" d="M3 26h26v5H3Z" />
      <path fill="#5a302d" d="M3 6h2V3h22v3h2v22H3Z" />
      <path fill="#cd7e3d" d="M5 7h22v19H5Z" />
      <path fill="#ffca78" d="M5 7h2V5h18v2h2v16H5Z" />
      <path :fill="tint[0]" d="M13 5h6v21h-6ZM5 13h22v5H5Z" />
      <path fill="#ffe5aa" d="M5 7h8v2H5Zm14 0h8v2h-8Z" />
      <path fill="#fffbeb" d="M10 9h12v2h2v10h-2v2H10v-2H8V11h2Z" />
      <path
        :d="symbol[id]"
        :fill="tint[0]"
        transform="translate(10 10) scale(.86)"
      />
      <g v-if="done">
        <path fill="#217554" d="M19 18h12v12H19Z" />
        <path fill="white" d="M21 23h2v2h2v-2h2v-2h2v4h-2v2h-2v1h-2v-2h-2Z" />
      </g>
    </g>
    <g v-else-if="'abc'.includes(kind)">
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        rx="5"
        fill="#fff6dc"
        :stroke="tint[0]"
        stroke-width="2"
        stroke-dasharray="4 2"
      />
      <path :d="symbol[id]" :fill="tint[0]" transform="translate(9 9)" />
    </g>
    <path
      v-else-if="index % 4 === 0"
      fill="#d2a260"
      opacity=".6"
      d="M4 20h5v2H4Zm3 4h5v1H7ZM22 7h4v2h-4Z"
    />
    <path
      v-else-if="index % 5 === 1"
      fill="#a4bd56"
      d="M3 5h2v3h2V3h2v7H5V8H3Z"
    />
  </svg>
</template>
