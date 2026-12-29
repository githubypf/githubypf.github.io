<script setup lang="ts">
import { useId } from 'vue'
const id = useId()
const leaves = [
  [13, 35, 0.95],
  [32, 26, 0.63],
  [21, 52, 0.52],
  [254, 154, 0.8],
  [272, 140, 1.1],
]
const glints = [
  [82, 14],
  [214, 39],
  [130, 153],
  [17, 105],
  [243, 98],
  [153, 66],
]
</script>
<template>
  <g>
    <defs>
      <radialGradient :id="id + 'pool'" r=".68">
        <stop stop-color="#54d6df" /><stop
          offset=".68"
          stop-color="#268fb7"
        /><stop offset="1" stop-color="#19537e" />
      </radialGradient>
      <pattern
        :id="id + 'tile'"
        width="24"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <path fill="#1d558c" d="M0 0h24v1H1v23H0Z" />
        <path fill="#cefaff" d="M1 1h22v1H2v21H1Z" />
      </pattern>
      <g :id="id + 'pad'">
        <path
          fill="#1a6572"
          d="M-11-3h3v-4h5v-3h8v3h4v4h2v10H8v3H3v2h-8v-2h-3V7h-3Z"
        />
        <path
          fill="#91d249"
          d="M-11-6h3v-3h5v-3h8v3h4v4h2v3H0l6 8H3v2h-8V6h-3V3h-3Z"
        />
        <path fill="#3ba45d" d="M-10-6h3v-3h5v6h4v1H0l5 8H1v1h-6V5h-3V2h-2Z" />
        <path fill="#d2ff91" d="M0-11h4v2h3v2H1v2h-2v-4h1ZM-8-4h3v2h-3Z" />
      </g>
      <g :id="id + 'lotus'">
        <path
          stroke="#953961"
          stroke-width="1.2"
          fill="#fc84a2"
          d="M-9-5h5v-3h2v-4h4v4h2v3h5v5H7v3H3v2h-6V3h-4V0h-2Z"
        />
        <path
          fill="#fff3e3"
          d="M-8-4h3v2h2v2h-3v-2h-2Zm7-5h2v5h-2Zm6 5h3v2H6v2H3v-2h2Z"
        />
        <path fill="#ffdd5b" d="M-3-1h6v3h-6Z" />
      </g>
    </defs>
    <path :fill="'url(#' + id + 'pool)'" d="M0 0h288v176H0Z" />
    <path opacity=".13" :fill="'url(#' + id + 'tile)'" d="M0 0h288v176H0Z" />
    <path
      fill="#95f6fb"
      opacity=".3"
      d="M0 0h28L163 176h-58ZM42 0h5l152 176h-19ZM209 0h26l53 80v55Z"
    />
    <g fill="#e1fff6">
      <path
        opacity=".6"
        d="M5 6h42v1H5Zm17 4h16v1H22Zm31-5h29v2H53Zm68 161h29v1h-29Zm-29 4h17v1H92ZM209 9h15v1h-15Zm6 2h13v1h-13Zm63 38h2v23h-2ZM6 107h1v18H6Zm2 11h1v21H8Z"
      />
      <g
        v-for="([x, y], i) in glints"
        :key="i"
        :transform="`translate(${x} ${y})`"
      >
        <path
          class="spark"
          :style="{ animationDelay: -i * 1.3 + 's' }"
          d="M-3 0h3v-3h1v3h3v1H1v3H0V1h-3Zm5 6h7v1H2Z"
        />
      </g>
    </g>
    <g
      v-for="i in 8"
      :key="i"
      :transform="`translate(${14 + ((i * 73) % 250)} ${22 + ((i * 61) % 134)})`"
    >
      <circle
        r="3"
        stroke="#ddfff9"
        stroke-width=".6"
        fill="none"
        opacity=".65"
      />
      <path fill="white" opacity=".7" d="M-2-2h2v1h-2ZM4 5h1v1H4Z" />
    </g>
    <use
      v-for="([x, y, s], i) in leaves"
      :key="i"
      :href="'#' + id + 'pad'"
      :transform="`translate(${x} ${y}) scale(${s})`"
    />
    <use :href="'#' + id + 'lotus'" transform="translate(22 30)" />
    <use :href="'#' + id + 'lotus'" transform="translate(266 146)" />
    <g
      v-for="x in [54, 108, 175, 227]"
      :key="x"
      :transform="`translate(${x} 3)`"
      opacity=".52"
    >
      <path
        fill="#ffa366"
        d="M-6 0H6v2h4v4H5v2h6v3H-8V8h5V6h-7V2h4Zm-1 14H8v2H4v2h-8v-2h-3Z"
      />
      <path fill="#ffe185" d="M-3 2h6v3h-6Zm1 7h6v2h-6Zm0 11h4v1h-4Z" />
    </g>
    <path stroke="#165875" stroke-width="4" fill="none" d="M0 0h288v176H0Z" />
  </g>
</template>
<style scoped>
.spark {
  animation: glint 4s ease-in-out infinite;
}
@keyframes glint {
  0%,
  100% {
    opacity: 0.12;
  }
  40% {
    opacity: 1;
  }
  55% {
    opacity: 0.46;
  }
  65% {
    opacity: 1;
  }
}
</style>
