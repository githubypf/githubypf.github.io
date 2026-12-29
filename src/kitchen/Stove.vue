<script setup lang="ts">
import Sprout from '../games/Sprout.vue'
import { seeds } from '../games/garden'
import Buddy from '../outing/Buddy.vue'
import Dish from './Dish.vue'
defineProps<{
  ingredients: number[]
  cooking: boolean
  running: boolean
  ready?: number
  happy: boolean
}>()
</script>
<template>
  <div class="scene" :class="{ running }" aria-hidden="true">
    <svg viewBox="0 0 300 102" shape-rendering="crispEdges">
      <!-- Tile backsplash, kitchen rail and copper pans -->
      <path fill="#d2ac87" d="M0 0h300v102H0Z" />
      <g
        v-for="i in 20"
        :key="i"
        :transform="'translate(' + (i - 1) * 15 + ' 0)'"
      >
        <path
          v-for="j in 5"
          :key="j"
          :transform="'translate(0 ' + (j - 1) * 15 + ')'"
          :fill="(i + j) % 2 ? '#f8deb3' : '#fff3d4'"
          d="M0 0h14v14H0Z"
        />
      </g>
      <path fill="#774331" d="M0 0h300v4H0ZM84 9h131v5H84Z" />
      <path fill="#e69a54" d="M0 0h300v2H0ZM85 10h129v2H85Z" />
      <g
        v-for="(x, i) in [95, 115, 180, 201]"
        :key="x"
        :transform="'translate(' + x + ' 10)'"
      >
        <path fill="#563728" d="M-1 0h3v16h-3Z" />
        <g v-if="i % 2">
          <path fill="#7b422c" d="M-4 11h9v3h3v10H5v3h-9v-3h-3V14h3Z" />
          <path fill="#e17d3d" d="M-3 13h7v3h2v7H3v2h-6v-2h-2v-8h2Z" />
          <path fill="#ffb766" d="M-3 15h6v2h-4v4h-2Z" />
        </g>
        <g v-else>
          <path fill="#425464" d="M-4 14h9v3h2v8H5v3h-9v-3h-2v-8h2Z" />
          <path fill="#a5bec7" d="M-3 16h7v2h1v7h-8Z" />
          <path fill="#e6fafc" d="M-3 17h3v6h-3Z" />
        </g>
      </g>
      <!-- Window, curtains and herb pot -->
      <path fill="#9a5237" d="M0 2h79v53H0Z" />
      <path fill="#82d8f6" d="M0 6h75v43H0Z" />
      <path
        fill="#fffdf3"
        d="M11 18h5v-4h5v-3h9v4h5v3h4v3H11Zm39 6h4v-4h6v-3h7v3h5v5H50Z"
      />
      <path fill="#66a982" d="M0 30h18v5h7v3h15v-4h8v-4h11v-4h13v6h3v18H0Z" />
      <path fill="#addb65" d="M0 42h24v4h14v-3h16v-6h13v4h8v9H0Z" />
      <path fill="#ffbf70" d="M38 5h4v45h-4ZM0 28h76v3H0ZM0 50h80v3H0Z" />
      <path fill="#ac503b" d="M0 1h25v7h-5v7h-4v7h-4v6H9v8h4v8h3v9H0Z" />
      <path fill="#ef7454" d="M0 2h22v4h-5v7h-4v7H9v7H6v9h4v8h3v7H0Z" />
      <path
        fill="#ffe6aa"
        d="M3 2h3v26H3ZM0 10h18v2H0Zm0 10h12v2H0Zm0 9h11v5H0Z"
      />
      <path
        fill="#397343"
        d="M22 48h-6v-7h4v-8h6v4h3v-6h5v8h3v-3h5v8h-5v5H25Z"
      />
      <path
        fill="#97d358"
        d="M21 34h4v6h-4Zm9-2h3v6h-3Zm6 7h5v4h-5Zm-19 3h7v3h-7Z"
      />
      <path fill="#754130" d="M15 47h28v6h-3v12H18V53h-3Z" />
      <path fill="#ee8053" d="M17 49h24v3H17Zm3 6h18v8H20Z" />
      <path fill="#ffe39b" d="M21 56h5v6h-5Zm8 2h7v2h-7Z" />
      <!-- Open shelf and labelled jars -->
      <path fill="#8d4a2d" d="M219 26h81v7h-7v6h-5v-6h-59v6h-4v-6h-6Z" />
      <path fill="#eca25d" d="M220 27h80v3h-80Z" />
      <g
        v-for="(color, i) in ['#e86a43', '#e9a43e', '#82af69', '#c57898']"
        :key="color"
        :transform="'translate(' + (223 + i * 19) + ' 7)'"
      >
        <path fill="#76442c" d="M2 0h11v5h2v14H0V5h2Z" />
        <path fill="#fffce1" d="M2 6h11v11H2Z" />
        <path :fill="color" d="M2 9h11v8H2ZM3 1h9v2H3Z" />
        <path fill="#fff4be" d="M4 10h7v5H4Z" />
      </g>
      <!-- Worktop and cabinets -->
      <path fill="#96492d" d="M0 64h300v38H0Z" />
      <path fill="#f3ae62" d="M0 66h300v14H0Z" />
      <path fill="#ffd392" d="M0 68h300v1H0Zm0 7h300v3H0Z" />
      <g
        v-for="x in [0, 50, 100, 150, 200, 250]"
        :key="x"
        :transform="'translate(' + x + ' 83)'"
      >
        <path fill="#ba623a" d="M1 0h47v19H1Z" />
        <path fill="#e48747" d="M3 2h43v16H3Z" />
        <path fill="#914028" d="M16 5h17v6H16Z" />
        <path fill="#ffdb7c" d="M17 5h15v3H17Z" />
      </g>
      <path fill="#91472e" d="M7 67h84v4h6v5H4v-6h3Z" />
      <path fill="#ffe3a0" d="M9 67h80v2h4v4H6v-4h3Z" />
      <Sprout
        v-for="(seed, i) in ingredients"
        :key="seed"
        :x="30 + i * 32"
        y="46"
        width="27"
        height="27"
        :crop="seeds[seed].name"
      />
      <g v-if="ready === undefined">
        <path fill="#453542" d="M107 67h86v24h-86Z" />
        <path fill="#77aaa4" d="M109 73h82v15h-82Z" />
        <path fill="#afded0" d="M110 74h80v3h-80Z" />
        <g
          v-for="x in [115, 172]"
          :key="x"
          :transform="'translate(' + x + ' 77)'"
        >
          <path fill="#473541" d="M2 0h6v2h2v6H8v2H2V8H0V2h2Z" />
          <path fill="#fff2b3" d="M2 2h6v6H2Z" />
        </g>
        <path fill="#3c4447" d="M135 79h30v6h-30Z" />
        <g v-if="cooking" class="flame">
          <path
            v-for="x in [128, 138, 148, 158, 168]"
            :key="x"
            :transform="'translate(' + x + ' 66)'"
            fill="#ffb52e"
            d="M0 0h7v5H0Z"
          />
        </g>
        <path
          fill="#572e30"
          d="M120 43h60v4h9v8h-9v8h-4v5h-52v-5h-4v-8h-9v-8h9Z"
        />
        <path fill="#e95036" d="M122 47h56v15h-4v4h-48v-4h-4Z" />
        <path fill="#ff9662" d="M124 48h51v3h-51Zm2 5h4v8h-4Z" />
        <path
          fill="#622e30"
          d="M116 46v-6h7v-4h10v-3h10v-6h14v6h10v3h10v4h7v6Z"
        />
        <path fill="#fb6941" d="M119 41h7v-3h9v-3h30v3h9v3h7v2h-62Z" />
        <path
          fill="#ffdb8c"
          d="M146 29h8v3h-8Zm-16 10h12v2h-12Zm14 15h5v2h2v-2h5v5h-3v2h-2v2h-2v-2h-2v-2h-3Z"
        />
      </g>
      <g v-else>
        <path fill="#c2743d" d="M105 75h90v6h-8v2h-74v-2h-8Z" />
        <path fill="#fff5ce" d="M104 72h92v6h-8v2h-76v-2h-8Z" />
        <Dish :index="ready" x="109" y="22" width="82" height="62" />
        <path
          fill="#fff9cd"
          d="M107 48h4v-5h2v5h5v2h-5v5h-2v-5h-4Zm80 3h4v-5h2v5h5v2h-5v5h-2v-5h-4Z"
        />
      </g>
      <g v-if="cooking || ready !== undefined" class="steam" fill="#fffdf5">
        <path
          d="M133 27v-6h-3v-6h3v-5h3v6h-2v4h3v7Zm27-1v-5h4v-5h-2v-6h4v6h2v6h-4v4Z"
        />
      </g>
    </svg>
    <Buddy :closed="happy" />
  </div>
</template>
<style scoped>
.scene {
  position: relative;
  overflow: hidden;
  border: 2px solid #562d25;
  box-shadow: 0 3px #562d25;
  border-radius: 12px;
  background: #ffe5ba;
}
.scene > svg {
  display: block;
  width: 100%;
}
.scene .buddy {
  position: absolute;
  width: 18%;
  bottom: 22%;
  right: 7%;
  filter: drop-shadow(0 3px #63352142);
}
.running .steam {
  animation: drift 1.4s steps(6) infinite;
}
.running .flame {
  animation: flicker 0.36s steps(2) infinite alternate;
}
@keyframes drift {
  from {
    transform: translateY(4px);
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
  to {
    transform: translateY(-9px);
    opacity: 0;
  }
}
@keyframes flicker {
  to {
    opacity: 0.55;
  }
}
@container (max-width:530px) {
  .scene > svg {
    width: 110%;
    margin-left: -5%;
  }
  .scene .buddy {
    width: 21%;
    right: 2%;
  }
}
</style>
