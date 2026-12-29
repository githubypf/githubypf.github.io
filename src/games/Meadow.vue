<script setup lang="ts">
import Cottage from './Cottage.vue'
</script>
<template>
  <svg viewBox="0 0 200 52" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#8adcfa" d="M0 0h200v52H0z" />
    <path fill="#aeecff" d="M0 19h200v20H0z" />
    <path fill="#d5faff" d="M0 26h200v16H0z" />
    <path
      fill="#fff8b7"
      d="M45 6h9v2h3v3h2v8h-2v3h-3v2h-9v-2h-3v-3h-2v-8h2V8h3Z"
    />
    <path
      fill="#ffda50"
      d="M45 8h9v2h2v3h1v5h-2v2h-2v2h-7v-2h-2v-2h-2v-6h2v-2h1Z"
    />
    <path
      v-for="pos in ['0 6', '53 13', '104 3', '175 10']"
      :key="pos"
      :transform="'translate(' + pos + ')'"
      fill="#fffef0"
      d="M0 9h3V6h6V2h3V0h8v2h3v3h5v2h3v4H0Z"
    />
    <path
      fill="#6db9ad"
      d="M0 22h12v3h6v4h8v3h9v-4h8v-3h10v-2h13v3h6v3h9v3h36v-5h7v-4h6v-3h7v-3h10v3h7v4h8v4h23v-5h15v23H0Z"
    />
    <path
      fill="#8ccf6d"
      d="M0 32h20v3h20v3h26v-4h8v-3h8v-3h9v-3h8v-3h11v3h7v3h7v3h7v3h10v3h33v-4h7v-4h19v18H0Z"
    />
    <path fill="#b9dd59" d="M0 40h200v12H0Z" />
    <path fill="#83bb4b" d="M0 43h200v3H0Z" />
    <g
      v-for="pos in ['-7 12', '13 22', '72 19', '119 20', '166 17', '185 9']"
      :key="pos"
      :transform="'translate(' + pos + ')'"
    >
      <path fill="#75432c" d="M10 19h4v11h-4Z" />
      <path fill="#377342" d="M0 11h2V6h4V2h4V0h6v3h4v5h3v5h2v7h-3v3H5v-2H0Z" />
      <path
        fill="#65ad3c"
        d="M1 12h2V7h4V3h4V1h4v3h4v5h3v5h-2v4h-5v2H6v-2H1Z"
      />
      <path fill="#a2d840" d="M2 12h2V7h4V4h3V2h4v3h3v4h-5v2H8v3H2Z" />
      <path fill="#ff7848" d="M5 10h3v3H5Zm11-3h3v3h-3Zm-4 9h3v3h-3Z" />
    </g>
    <Cottage x="134" y="12" width="38" height="33" />
    <path fill="#99603a" d="M0 44h200v4H0Z" />
    <path fill="#ffe2a3" d="M0 44h200v2H0Z" />
    <g
      v-for="n in 16"
      :key="n"
      :transform="'translate(' + (n * 13 - 14) + ' 39)'"
    >
      <path fill="#ad6b38" d="M0 2h1V0h3v2h1v10H0Z" />
      <path fill="#fff2bb" d="M0 3h1V1h2v2h1v7H0Z" />
      <path fill="#d1934b" d="M1 6h2v1H1Z" />
    </g>
    <path
      fill="#345553"
      d="M89 12h2v1h2v1h1v-1h2v-1h2v1h-2v1h-1v1h-3v-1h-1v-1h-2ZM99 8h2v1h2V8h2v1h-1v1h-4V9h-1Z"
    />
  </svg>
</template>
