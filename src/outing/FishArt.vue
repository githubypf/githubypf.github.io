<script setup lang="ts">
import { fish } from './trip'
defineProps<{ index: number }>()
</script>

<template>
  <svg
    viewBox="0 0 32 20"
    shape-rendering="crispEdges"
    aria-hidden="true"
    :style="{ color: fish[index].color }"
  >
    <g fill="currentColor" stroke="#1b2c46" stroke-width="1.25">
      <path
        v-if="index === 1"
        d="M22 10h3V7h2V5h4v4h-2v3h1v3h1v2h-4v-2h-2v-2h-3Z"
      />
      <path v-else d="M22 9h3V7h2V5h3v3h-1v5h1v3h-3v-2h-2v-2h-3Z" />
      <path v-if="index === 4" d="M8 6V3h3V1h2v2h2V2h2v2h3v4Z" />
      <path v-else d="M10 7V4h2V2h4v2h2v1h2v3Z" />
      <path d="M10 13v3h2v2h3v-2h2v-3Z" />
      <path
        v-if="index === 0 || index === 2"
        d="M2 9h2V7h4V6h10v1h4v1h3v5h-5v1H8v-1H4v-1H2Z"
      />
      <path v-else d="M2 9h2V7h2V6h3V5h9v1h3v2h3v5h-4v1h-2v1H8v-1H5v-1H2Z" />
    </g>
    <path fill="#fff" opacity=".7" d="M6 8h3V7h8v1H9v1H6Z" />
    <path fill="#fff" opacity=".85" d="M5 12h16v1H7v-1Z" />
    <path fill="#163962" opacity=".5" d="M24 10h3v1h-3ZM12 10h4v2h-2v-1h-2Z" />
    <path v-if="index === 0" fill="#6294b3" d="M10 8h8v1h4v1H10Z" />
    <g v-else-if="index === 1">
      <path
        fill="#fff5df"
        d="M4 10V8h2V7h4v2h2v4h2v1H8v-1H6v-2H4ZM16 6h2v1h2v2h-2v2h-2ZM20 10h3v2h-3Z"
      />
      <path
        fill="#c94a26"
        d="M9 6h4v2H9ZM13 10h3v2h-3ZM26 9h2v3h-2ZM1 13h3v1H1Z"
      />
    </g>
    <path
      v-else-if="index === 2"
      fill="#d9ff88"
      d="M10 9h13v1H10ZM12 4h3v1h-3Z"
    />
    <path
      v-else-if="index === 3"
      fill="#fee980"
      d="M13 3h2v2h-2ZM14 8h2v2h-2Zm4 1h2v2h-2ZM12 15h2v2h-2ZM27 8h1v2h-1Z"
    />
    <path
      v-else-if="index === 4"
      fill="#20528a"
      d="M10 6h2v4h-2Zm4 0h2v3h-2Zm4 1h2v4h-2Z"
    />
    <path
      v-else-if="index === 5"
      fill="#ffe574"
      d="M14 6h1v2h2v1h-2v2h-1V9h-2V8h2ZM19 8h2v2h-2ZM9 11h2v1H9ZM27 9h1v3h-1ZM12 15h2v1h-2Z"
    />
    <path fill="white" d="M5 8h4v4H5Z" />
    <path fill="#17283c" d="M5 9h3v3H5Z" />
  </svg>
</template>
