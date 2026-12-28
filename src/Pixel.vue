<script setup lang="ts">
import { icons } from './icons'
defineProps<{ name: string }>()
</script>
<template>
  <svg
    class="pixel"
    aria-hidden="true"
    viewBox="0 0 20 20"
    shape-rendering="crispEdges"
  >
    <path
      v-for="([fill, d], i) in icons[name] || icons.folder"
      :key="i"
      :fill="fill"
      :d="d"
    />
  </svg>
</template>
