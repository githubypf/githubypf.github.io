<script setup lang="ts">
import { computed } from 'vue'
import { menu } from './recipes'
const props = defineProps<{ index: number }>()
const colors = ['#ff8b21', '#e94936', '#ffda4b', '#8451b1', '#f5b431']
const pair = computed(() => menu[props.index].pair)
</script>
<template>
  <svg viewBox="0 0 42 32" shape-rendering="crispEdges" aria-hidden="true">
    <path
      fill="#723525"
      d="M1 12h3V9h5V7h5V5h15v3h5v2h5v2h2v8h-3v4h-4v3h-5v3H13v-3H8v-3H4v-4H1Z"
    />
    <path fill="#ffeec5" d="M3 13h36v6h-3v4h-4v2h-4v3H14v-3h-4v-2H6v-4H3Z" />
    <path
      :fill="['#42928c', '#4796c8', '#dd624c'][index % 3]"
      d="M4 17h34v3h-5v2H9v-2H4Zm11 8h12v2H15Z"
    />
    <path
      :fill="index % 3 === 1 ? '#fff5b4' : '#e68534'"
      d="M3 13h3v-2h5V9h5V7h12v3h5v2h4v3H3Z"
    />
    <path
      v-if="index % 3 === 1"
      fill="#ffffec"
      d="M11 8h4V5h5V3h8v4h4v4h3v3H8v-3h3Z"
    />
    <path :fill="colors[pair[0]]" d="M6 10h6v4H6Zm9-6h5v6h-5Zm11 6h6v4h-6Z" />
    <path :fill="colors[pair[1]]" d="M10 6h5v5h-5Zm9 4h6v5h-6Zm7-5h5v5h-5Z" />
    <path
      v-if="index % 3 === 0"
      fill="#ffe490"
      d="M8 12h20v2h-20Zm6-4h5v2h-5Zm17 3h4v2h-4Z"
    />
    <path v-if="index % 3 === 2" fill="#734126" d="M0 13h5v3H0Zm37 0h5v3h-5Z" />
    <path fill="#458734" d="M21 7h-3V3h4v2h2V1h5v4h-3v2h-2v2h-3Z" />
    <path fill="#fff" d="M7 11h3v1H7Zm20-5h3v1h-3Zm-12 7h2v2h-2ZM9 18h5v2H9Z" />
  </svg>
</template>
