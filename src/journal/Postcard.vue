<script setup lang="ts">
import { computed } from 'vue'
import Mood from './Mood.vue'
const props = defineProps<{ index: number }>()
const colors = computed(
  () =>
    [
      ['#ffd688', '#ffe9b6', '#f9ab57', '#da6959'],
      ['#98e6cf', '#caefe2', '#85c27e', '#4c8f63'],
      ['#9fdafa', '#d3f0ff', '#7ebacf', '#55969b'],
      ['#665c9f', '#9581c9', '#665b95', '#3d4979'],
      ['#9abfe2', '#c6dcef', '#849cbb', '#526d94'],
      ['#ceaddf', '#f3c8d3', '#a689b6', '#76548e'],
    ][props.index] ?? ['#a7dafa', '#dff7fc', '#8bc797', '#4a9781'],
)
</script>
<template>
  <svg aria-hidden="true" viewBox="0 0 170 48" shape-rendering="crispEdges">
    <path :fill="colors[0]" d="M0 0h170v48H0Z" />
    <path :fill="colors[1]" d="M0 21h170v27H0Z" />
    <g v-if="index === 3" fill="#fff3ba">
      <path
        v-for="i in 20"
        :key="i"
        :transform="
          'translate(' + ((i * 29) % 165) + ' ' + ((i * 7) % 18) + ')'
        "
        d="M0 0h1v1H0Z"
      />
    </g>
    <g v-else fill="#fffdf3">
      <path
        v-for="pos in ['-7 12', '36 5', '104 9', '145 4']"
        :key="pos"
        :transform="'translate(' + pos + ')'"
        d="M0 8h5V5h5V2h3V0h8v3h3v3h5v2h5v3H0Z"
      />
    </g>
    <path
      :fill="colors[2]"
      d="M0 26h8v-3h10v-4h13v3h9v3h8v4h8v3h20v3h31v-4h15v-3h8v-4h7v-4h8v-3h12v3h7v4h6v24H0Z"
    />
    <path
      :fill="colors[3]"
      d="M0 28h7v-4h7v3h4v3h12v4h10v3h8v3h21v3h27v-3h20v-3h13v-3h16v-4h11v-4h14v22H0Z"
    />
    <g
      v-for="pos in ['5 15', '16 20', '131 18', '155 11']"
      :key="pos"
      :transform="'translate(' + pos + ')'"
    >
      <path fill="#623f42" d="M5 9h3v13H5Z" />
      <path
        :fill="index === 3 ? '#293662' : '#326e5f'"
        d="M0 14h2v-3h2v-1H1V8h2V5h2V2h1V0h1v2h1v3h2v3h2v2H9v2h2v2h2v2H0Z"
      />
    </g>
    <path
      :fill="index === 3 ? '#4c597d' : '#94ca6d'"
      d="M0 40h29v2h15v2h62v-2h18v-2h18v-2h28v10H0Z"
    />
    <path fill="#5a3931" d="M28 34h17v9H28Z" />
    <path fill="#ffda90" d="M29 34h15v8H29Z" />
    <path fill="#ae4e40" d="M25 35v-3h3v-3h4v-3h3v-2h4v2h3v3h3v3h3v3Z" />
    <path fill="#743833" d="M31 37h4v6h-4Zm7 0h4v3h-4Z" />
    <path fill="#ffef82" d="M39 37h2v2h-2Z" />
    <Mood
      v-if="index >= 0"
      :index="index"
      x="66"
      y="2"
      width="38"
      height="38"
    />
    <g v-else>
      <path fill="#ffba44" d="M79 9h12v3h4v4h2v10h-3v3H76v-3h-3V16h3v-4h3Z" />
      <path fill="#ffdf6e" d="M80 10h10v3h4v4h2v8h-4v3H77v-3h-3v-8h3v-4h3Z" />
      <path fill="#fffef9" d="M57 25h8v-4h6v-3h7v3h5v4h5v4H57Z" />
    </g>
  </svg>
</template>
