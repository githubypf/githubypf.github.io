<script setup lang="ts">
import { computed } from 'vue'
import { species } from './album'
const props = defineProps<{ i: number }>()
const colors = computed(() => species[props.i])
</script>
<template>
  <svg viewBox="0 0 24 20" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#342a3d" d="M10 15h1v4H9v1h3v-4h2v4h3v-1h-2v-4h-5Z" />
    <g class="tail" v-if="i !== 7">
      <path
        v-if="[0, 1, 5].includes(i)"
        fill="#22263c"
        d="M9 10H6V8H3V6H0v5h2v1h2v1h2v1h4Z"
      />
      <path v-else fill="#22263c" d="M9 9H6v1H2v4h6v1h2Z" />
      <path
        :fill="i === 6 ? '#ff6439' : colors[4]"
        :d="
          [0, 1, 5].includes(i)
            ? 'M1 8h2v1h2v1h2v1h1v2H6v-1H4v-1H2v-1H1Z'
            : 'M3 11h6v2H3Z'
        "
      />
    </g>
    <path
      fill="#202539"
      d="M12 2h6v1h2v2h1v6h-1v3h-2v2h-2v1H9v-1H7v-2H5V9h2V7h3V4h2Z"
    />
    <path
      :fill="colors[2]"
      d="M12 3h6v1h1v1h1v6h-1v2h-2v2h-2v1H9v-1H8v-2H6V9h2V8h3V5h1Z"
    />
    <path :fill="colors[3]" d="M12 9h8v2h-1v2h-2v2h-2v1H9v-2h2Z" />
    <path v-if="i === 2 || i === 5" fill="#242a41" d="M11 5h8v2h-8z" />
    <path v-if="i === 3" fill="#fffada" d="M13 6h7v4h-7Z" />
    <path v-if="i === 3" fill="#492d34" d="M14 8h2v2h-2Z" />
    <path v-if="i === 4" fill="#19ced3" d="M10 4H7V3h3V2h5v2Z" />
    <path v-if="i === 4 || i === 1" fill="#fff" d="M12 7h3v3h-3Z" />
    <path v-if="i === 5" fill="#242a41" d="M14 9h6v2h-2v1h-3Z" />
    <path fill="#272339" d="M16 5h3v3h-3Z" />
    <path fill="#fff" d="M17 5h1v1h-1Z" />
    <path
      :fill="i === 1 || i === 2 ? '#f24722' : '#292435'"
      :d="i === 4 ? 'M20 6h5v2h-5Z' : 'M20 6h3v1h1v1h-2v1h-2Z'"
    />
    <path v-if="i === 1" fill="#ffa060" d="M20 6h2v1h-2Z" />
    <path :fill="colors[4]" d="M9 8h4v1h1v3h-2v1H6V9h3Z" />
    <path
      fill="#fff"
      :opacity="i === 4 || i === 5 || i === 0 ? 1 : 0.35"
      d="M9 9h4v1h-2v1H8v-1h1Z"
    />
    <path v-if="i === 6" fill="#fc7436" d="M6 12h3v2H7v-1H6Z" />
  </svg>
</template>
