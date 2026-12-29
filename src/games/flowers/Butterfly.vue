<script setup lang="ts">
import { computed } from 'vue'
import { butterflies } from './garden'
const props = defineProps<{ index: number }>()
const bug = computed(() => butterflies[props.index])
</script>
<template>
  <svg viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
    <g
      v-for="dir in [1, -1]"
      :key="dir"
      :transform="`translate(16 0) scale(${dir} 1)`"
    >
      <path fill="#3c2b49" d="M0 10V7h2V5h2v3H2v2Z" />
      <path
        fill="#352745"
        :d="
          index % 2
            ? 'M0 10h3V7h4V4h4V1h5v10h-2v3h-4v2h3v6h-2v3H8v-2H5v-3H2v-2H0Z'
            : 'M0 10h3V7h3V4h7v2h3v6h-3v3h-3v2h3v5h-3v2H5v-2H2v-4H0Z'
        "
      />
      <path
        :fill="bug.color"
        d="M1 12h3V9h3V7h6v4h-3v2H7v2H2Zm1 5h7v1h2v3H9v1H6v-2H4v-1H2Z"
      />
      <path
        :fill="bug.spot"
        :d="
          index > 3
            ? 'M5 10h2V8h2v2h2v2H9v2H7v-2H5ZM7 18h2v2H7Z'
            : 'M7 9h4v2H8v2H5v-2h2ZM5 17h3v2H5Z'
        "
      />
      <path fill="#fff8d2" d="M12 5h2v2h-2Zm-1 7h2v1h-2Z" />
    </g>
    <path fill="#342541" d="M14 9h4v11h-1v2h-2v-2h-1Z" />
    <path fill="#ffca91" d="M15 12h2v5h-2Z" />
  </svg>
</template>
