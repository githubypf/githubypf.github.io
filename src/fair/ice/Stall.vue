<script setup lang="ts">
import { useId } from 'vue'
const id = useId()
</script>
<template>
  <svg
    viewBox="0 0 360 112"
    preserveAspectRatio="xMidYMid slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="id" x2="0" y2="1">
        <stop stop-color="#292654" />
        <stop offset=".68" stop-color="#8160ac" />
        <stop offset="1" stop-color="#ffa09b" />
      </linearGradient>
    </defs>
    <path :fill="'url(#' + id + ')'" d="M0 0h360v112H0Z" />
    <path
      fill="#f9afcf"
      d="M0 52h28v-4h22v4h13v3H0Zm257-6h32v-4h13v4h10v3h-55Z"
    />
    <path
      fill="#3c3562"
      d="M0 87V56h12V45h4v11h10v8h17v-6h17v6h66v7h86v-5h28v-9h12v9h24v-8h23v-6h13v4h23V42h12v21h13v24Z"
    />
    <path
      fill="#ffc177"
      d="M11 67h5v5h-5Zm14 7h3v4h-3Zm24-12h5v4h-5Zm255-2h6v6h-6Zm16 5h6v7h-6Zm14-6h6v6h-6Z"
    />
    <g
      v-for="n of 27"
      :key="n"
      :transform="
        'translate(' + ((n * 143) % 360) + ' ' + (21 + ((n * 31) % 35)) + ')'
      "
      fill="#fff6bb"
    >
      <path :d="n % 4 ? 'M0 0h1v1H0Z' : 'M0 0h2v2h2v2H2v2H0V4h-2V2h2Z'" />
    </g>
    <g
      v-for="x of [3, 83, 261, 341]"
      :key="x"
      :transform="'translate(' + x + ' 16)'"
    >
      <path
        fill="#4c2952"
        d="M7 0h2v10h4v4h2v4h2v9h-2v4h-3v3H9v7H7v-7H4v-3H1v-4h-2v-9h2v-4h2v-4h4Z"
      />
      <path fill="#fa5663" d="M4 14h8v3h2v10h-3v3H5v-3H2V17h2Z" />
      <path fill="#ffa047" d="M4 17h8v9H4Z" />
      <path fill="#ffed96" d="M6 17h3v9H6ZM7 34h2v6H7Z" />
    </g>
    <g
      v-for="n of 18"
      :key="n"
      :transform="'translate(' + (n - 1) * 20 + ' 0)'"
    >
      <path fill="#572b50" d="M0 0h20v15h-3v4H3v-4H0Z" />
      <path :fill="n % 2 ? '#ff7186' : '#fff5cd'" d="M0 0h20v13h-4v3H4v-3H0Z" />
      <path :fill="n % 2 ? '#db4265' : '#ffb386'" d="M0 9h20v4h-4v3H4v-3H0Z" />
      <path fill="#f3814f" d="M7 19h6v4H7Z" />
      <path fill="#fff6ae" d="M8 18h4v4H8Z" />
    </g>
  </svg>
</template>
