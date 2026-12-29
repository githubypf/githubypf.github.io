<script setup lang="ts">
import { computed } from 'vue'

// The menu uses the same three layers as the full dessert.
const props = defineProps<{
  bowl?: number
  syrup?: number
  extra?: number
  part?: number
}>()
const hasIce = computed(() =>
  [props.bowl, props.syrup, props.extra].some((n) => n != null && n >= 0),
)
const colors = computed(
  () =>
    [
      ['#ffd0dd', '#ff829b', '#c54575'],
      ['#cdf9ef', '#79d5cc', '#318c97'],
      ['#fff3aa', '#ffc257', '#dc803d'],
    ][props.bowl ?? -1] ?? ['#fffdfd', '#dddff2', '#a6afd2'],
)
const glaze = computed(
  () =>
    [
      ['#ffd1ca', '#ff8a97', '#fa4669', '#bd2653'],
      ['#dcccff', '#b59cff', '#8760df', '#6538ab'],
      ['#fff19e', '#ffd24c', '#ffa837', '#eb7124'],
    ][props.syrup ?? -1] ?? ['#ffffff', '#ecfaff', '#d6f1fc', '#b8daf3'],
)
</script>
<template>
  <svg
    :viewBox="
      ['2 32 68 58', '1 4 70 60', '13 -1 46 39'][part ?? -1] ?? '0 0 72 76'
    "
    shape-rendering="crispEdges"
    aria-hidden="true"
    fill="#502d46"
  >
    <g v-if="part == null || part === 0">
      <path
        d="M5 42h62v9h-3v6h-4v5h-5v4h-6v3h3v6H20v-6h3v-3h-6v-4h-5v-5H8v-6H5Z"
      />
      <path
        :fill="colors[2]"
        d="M8 45h56v4h-3v7h-4v4h-5v3h-6v3H26v-3h-6v-3h-5v-4h-4v-7H8Zm15 26h26v2H23Z"
      />
      <path
        :fill="colors[1]"
        d="M8 45h56v4h-3v6h-5v4h-6v3H22v-3h-6v-4h-5v-6H8Z"
      />
      <path :fill="colors[0]" d="M8 45h56v3H8Zm4 5h4v5h-4Zm5 6h3v3h-3Z" />
      <path
        v-if="bowl === 0"
        fill="#fffdf4"
        d="M28 52h6v2h4v-2h6v6h-3v2h-3v2h-4v-2h-3v-2h-3Z"
      />
      <path
        v-if="bowl === 1"
        fill="#fffdf4"
        d="M17 51h6v2h6v-2h5v2h6v-2h6v2h6v-2h5v4h-5v2h-6v-2h-6v2h-6v-2h-5v2h-6v-2h-6Z"
      />
      <path
        v-if="bowl === 2"
        fill="#fffdf4"
        d="M34 50h4v4h6v3h-3v5h-3v-2h-4v2h-3v-5h-3v-3h6Zm-13 3h4v4h-4Zm26 0h4v4h-4Z"
      />
    </g>
    <g v-if="part === 1 || (part == null && hasIce)">
      <path
        v-if="part == null"
        d="M44 28l10-17h2V8h3V6h6v2h2v7h-2v3h-4v3h-3l-7 12Z"
      />
      <path
        v-if="part == null"
        fill="#ffd46c"
        d="M47 29l10-16h2v-3h5v4h-3v3h-4l-7 13Z"
      />
      <path
        d="M4 45V35h3v-6h5v-6h5v-5h7v-4h7v-2h12v3h6v4h7v5h5v5h4v8h3v8h-6v2H9v-2Z"
      />
      <path
        fill="#fffdf8"
        d="M7 43v-7h3v-6h5v-6h5v-4h6v-4h7v-2h8v3h6v4h7v5h5v5h3v7h3v5Z"
      />
      <path
        fill="#c6def2"
        d="M8 40h8v-3h4v4h5v-2h4v4H8Zm28-1h5v2h9v-4h4v3h5v-5h3v3h3v5H36Z"
      />
      <path
        :fill="glaze[3]"
        d="M10 31h5v-7h5v-4h6v-4h7v-2h8v3h6v4h7v5h5v5h3v5h-5v-3h-4v5h-6v-6h-6v2h-4v5h-6v-7h-4v-2h-4v7h-5v-5h-4v4h-4Z"
      />
      <path
        :fill="glaze[2]"
        d="M10 31h5v-7h5v-4h6v-4h7v-2h8v3h6v4h7v5h5v5h-7v4h-4v-5h-8v2h-5v4h-3v-6h-4v-2h-6v6h-3v-5h-4v3h-5Z"
      />
      <path
        :fill="glaze[1]"
        d="M15 27v-3h5v-4h6v-4h7v-2h8v3h6v4h7v5h-7v2h-4v-3h-8v3h-7v-3h-6v2Z"
      />
      <path :fill="glaze[0]" d="M20 24v-4h6v-4h7v-2h8v3h4v3h-8v2h-5v-3h-4v4Z" />
      <path
        fill="#fffef4"
        d="M24 24h4v3h-4Zm12 4h3v2h-3Zm13-5h3v3h-3Zm-35 9h3v3h-3Z"
      />
    </g>
    <g v-if="extra === 0">
      <path d="M25 14h3V9h3V6h4V3h8v3h-4v4h4v6h3V9h-3V5h-7v3h-4v3h-3v5h-4Z" />
      <path fill="#60b955" d="M36 4V1h9v2h5v4h-9V5Z" />
      <g
        v-for="(p, i) of ['18 11', '32 13']"
        :key="i"
        :transform="'translate(' + p + ')'"
      >
        <path d="M0 4h3V1h4V0h6v2h3v3h2v7h-3v3h-3v2H5v-2H2v-3H0Z" />
        <path fill="#c9214c" d="M2 5h3V3h8v2h2v6h-2v2h-3v2H6v-2H4v-2H2Z" />
        <path fill="#ff4252" d="M2 6h3V3h7v3h1v4h-3v2H4V9H2Z" />
        <path fill="#fff4e3" d="M5 5h4v3H5Z" />
      </g>
    </g>
    <g v-else-if="extra === 1">
      <path
        d="M15 7h12v3h5v3h4V7h5V4h7V1h8v11h-3v5h-4v3h-5v3h-6v5h-9v-2h-6v-3h-4v-5h-4Z"
      />
      <path
        fill="#339c73"
        d="M18 10h8v2h5v4h4v6h3V9h5V6h10v5h-3v5h-4v3h-5v2h-4v4H26v-3h-5v-5h-3Z"
      />
      <path
        fill="#8be164"
        d="M18 10h8v2h5v4h3v5h-4v-3h-4v-3h-8Zm20 7V9h5V6h9v3h-5v3h-4v3h-3v2Z"
      />
      <path fill="#e1ff97" d="M22 12h5v2h-5Zm21-4h5v2h-5Z" />
    </g>
    <g v-else-if="extra === 2">
      <path
        d="M19 11h3V7h4V4h5V2h10v2h5v3h4v4h3v12h-3v4h-4v3H26v-3h-4v-4h-3Z"
      />
      <path
        fill="#ffaf23"
        d="M22 12h3V8h4V6h5V4h5v2h5v2h4v4h2v10h-3v4h-4v2H29v-2h-4v-4h-3Z"
      />
      <path fill="#fffdd5" d="M25 12h3V9h4V7h8v2h4v3h3v8h-3v4H28v-4h-3Z" />
      <path
        fill="#ffe44b"
        d="M28 13h3v-3h4v6h-7Zm10-3h4v3h2v3h-6Zm-10 9h7v4h-4v-2h-3Zm10 0h6v2h-3v2h-3Z"
      />
    </g>
  </svg>
</template>
