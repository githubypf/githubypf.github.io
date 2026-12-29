<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{ line: number; gold: boolean }>()
const id = useId()
const palette = computed(
  () =>
    [
      [
        '#63c7fc',
        '#fcfdbd',
        '#77b6c0',
        '#579f86',
        '#217374',
        '#b8e563',
        '#eb5c50',
      ],
      [
        '#bc8adf',
        '#ffd279',
        '#b5788b',
        '#965782',
        '#5c466f',
        '#ffa452',
        '#077f91',
      ],
      [
        '#202656',
        '#be8fdd',
        '#6d69ab',
        '#43468a',
        '#313365',
        '#889adf',
        '#d65795',
      ],
    ][props.line],
)
</script>
<template>
  <svg
    viewBox="0 0 220 86"
    preserveAspectRatio="xMidYMid slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="id" x2="0" y2="1">
        <stop :stop-color="palette[0]" />
        <stop offset=".76" :stop-color="palette[1]" />
      </linearGradient>
    </defs>
    <path :fill="'url(#' + id + ')'" d="M0 0h220v86H0Z" />
    <path
      fill="#fff5a9"
      d="M145 6h12v2h4v4h2v11h-2v4h-4v2h-12v-2h-4v-4h-2V12h2V8h4Z"
    />
    <path
      fill="#ffce6d"
      d="M143 19h2v3h3v2h9v-2h3v2h-2v2h-4v1h-7v-2h-2v-2h-2Z"
    />
    <path
      fill="#fffdf3"
      :opacity="line === 2 ? 0.35 : 1"
      d="M1 22h7v-4h8v-4h11v4h8v5h8v2H1Zm77-9h9V9h5V6h11v4h8v4h7v2H78Zm76 12h10v-4h7v-3h10v4h7v3h6v2h-40Z"
    />
    <g v-if="line === 2 || gold" fill="#ffffcd">
      <path
        v-for="i of 43"
        :key="i"
        :transform="
          'translate(' + ((i * 79) % 218) + ' ' + ((i * 37) % 31) + ')'
        "
        :d="i % 6 ? 'M0 0h1v1H0Z' : 'M0 0h1v2h2v1H1v2H0V3h-2V2h2Z'"
      />
    </g>
    <g v-if="gold" fill="none" stroke-width="3">
      <path
        v-for="(c, i) of [
          '#ff6a96',
          '#ffab58',
          '#fff599',
          '#88e99a',
          '#75d5ff',
        ]"
        :key="c"
        :stroke="c"
        :transform="'translate(0 ' + 3 * i + ')'"
        d="M12 37V26h6v-8h8v-6h10V8h10V5h25v3h11v4h9v6h7v9h5v9"
      />
    </g>
    <path
      :fill="palette[2]"
      d="M0 36h18v-5h7v-4h7v-6h7v-4h9v4h5v5h7v6h9v5h8v-5h9v-6h8v-5h9v5h7v5h6v4h13v-4h7v-3h10v4h8v5h17v-6h8v-4h11v5h11v5h19v41H0Z"
    />
    <path
      fill="#fffbed"
      d="M25 29v-2h7v-6h7v-4h9v4h5v5h7v4h-6v-2h-7v-3h-4v4h-5v-2h-6v2Zm61-1v-2h8v-5h9v5h6v3h-6v-2h-4v3h-5v-2Z"
    />
    <path
      :fill="palette[3]"
      d="M0 32h10v3h11v5h14v4h20v7h16v-4h16v-6h15v-4h17v4h21v6h19v-5h12v-4h20v-3h10v-4h11v-4h9v53H0Z"
    />
    <g
      v-for="i of 21"
      :key="i"
      :transform="
        'translate(' +
        (i * 11 - 10) +
        ' ' +
        (50 + ((i * 41) % 8)) +
        ') scale(1 ' +
        (0.4 + (i % 7) * 0.07) +
        ')'
      "
    >
      <path
        :fill="palette[4]"
        d="M0-22h2v4h2v3h2v4H4v2h3v3h2v3H3v4h-5v-4h-6v-3h3v-4h3v-2h-3v-4h3v-3h2Z"
      />
    </g>
    <path :fill="palette[5]" d="M0 54h43v5h50v-4h56v4h38v-4h33v31H0Z" />
    <path fill="#343350" d="M0 72h220v6H0Z" />
    <path fill="#b77c65" d="M0 73h220v2H0Z" />
    <g class="train" fill="#322741">
      <path d="M49 61h111v5H49Z" />
      <g
        v-for="(x, k) of [9, 67, 125]"
        :key="k"
        :transform="'translate(' + x + ' 0)'"
      >
        <g
          v-for="wheel of [6, 35]"
          :key="wheel"
          :transform="'translate(' + wheel + ' 61)'"
        >
          <path d="M0 0h11v9H9v2H2V9H0Z" />
          <path fill="#908198" d="M3 4h5v4H3Z" />
        </g>
        <path d="M0 40h3v-3h5v-2h39v2h4v3h3v26H0Z" />
        <path fill="#fffcdd" d="M2 42h50v21H2Z" />
        <path fill="#8884a4" d="M4 39h4v-2h38v2h4v2H4Z" />
        <path
          :fill="gold ? '#efa42d' : palette[6]"
          d="M2 57h50v6H2Zm0-15h50v2H2Z"
        />
        <path fill="#ffddb2" d="M2 58h50v1H2Z" />
        <g
          v-for="a of [5, 21, 37]"
          :key="a"
          :transform="'translate(' + a + ' 45)'"
        >
          <path d="M0 1h2V0h10v1h1v10H0Z" />
          <path fill="#476182" d="M1 2h11v7H1Z" />
          <path fill="#8ad4eb" d="M1 2h8v1H7v2H5v2H3v2H1Z" />
          <path v-if="a === 21" fill="#ffdb83" d="M3 2h2v2h3V2h2v7H3Z" />
          <path v-if="a === 21" d="M4 5h1v2H4Zm4 0h1v2H8Z" />
        </g>
      </g>
      <path d="M174 35h5v3h3v4h3v7h3v13h-2v4h-10Z" />
      <path fill="#fff5cb" d="M175 40h4v3h2v7h4v12h-9Z" />
      <path :fill="gold ? '#efa42d' : palette[6]" d="M175 55h10v7h-10Z" />
      <path fill="#fff899" d="M181 54h6v4h-6Z" />
      <path d="M145 36v-3h4v-3h-3v-2h13v2h-6v3h4v3Z" />
    </g>
    <path
      :fill="palette[4]"
      d="M0 65h6v-6h7v5h9v4h8v6h10v4h14v4h47v-3h8v-4h7v3h11v4h41v-4h16v-5h10v-6h9v-4h10v-4h7v27H0Z"
    />
    <g
      v-for="(p, i) of [
        '8 61',
        '17 65',
        '32 73',
        '41 78',
        '65 81',
        '84 79',
        '107 77',
        '115 76',
        '142 81',
        '175 77',
        '193 72',
        '200 67',
        '211 62',
      ]"
      :key="p"
      :transform="'translate(' + p + ')'"
    >
      <path fill="#8fc755" d="M0 2h1v3h2V3h2v3H2v2h-3V6h-3V4h3V2Z" />
      <path
        :fill="i % 2 ? '#ff8b89' : '#fffbea'"
        d="M-1-3h3v2h2v3H2v1h-3V2h-2v-3h2Z"
      />
      <path fill="#ffbb34" d="M0-1h2v2H0Z" />
    </g>
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .move .train {
    animation: arrive 0.53s steps(18);
  }
}
@keyframes arrive {
  from {
    transform: translateX(-73px);
  }
}
</style>
