<script setup lang="ts">
defineProps<{ index: number }>()
</script>
<template>
  <svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <g v-if="index === 0">
      <path fill="#244637" d="M5 8V3H4V1h5v2h3v2h2V3h3V2h5v4h-3v2h-4v3H9V8Z" />
      <path
        fill="#8fc944"
        d="M6 3h2v1h2v2H7V5H6Zm8 3h2V5h2V4h2v1h-2v1h-2v1h-2Z"
      />
      <path
        fill="#512e27"
        d="M6 7h3V6h6v1h3v3h2v4h-1v4h-2v2h-2v2h-2v1h-2v-1H9v-2H7v-2H5v-4H4v-4h2Z"
      />
      <path
        fill="#a5532e"
        d="M8 8h8v3h2v2h-2v-1h-3v2h3v1h1v2h-3v2h-2v2h-1v-2H9v-2H7v-3H6v-3h2Z"
      />
      <path
        fill="#f3a949"
        d="M8 8h3v2H8Zm5 0h3v2h-3Zm-7 3h2v2H6Zm4 0h4v2h-4Zm-2 4h3v2H8Zm5 0h3v2h-3Zm-2 3h2v1h-2Z"
      />
    </g>
    <g v-else-if="index === 1">
      <path
        fill="#214735"
        d="M11 12h2v6h2v-2h3v-1h4v4h-2v2h-5v1h-2v1h-2v-2H7v-1H5v-2H3v-3h5v1h2v1h1Z"
      />
      <path
        fill="#78bf4d"
        d="M6 17h2v1h2v1H7v-1H6Zm9 2h2v-1h2v-1h1v1h-1v1h-2v1h-2Z"
      />
      <path
        fill="#6c2b43"
        d="M8 2h2V1h4v1h2v3h4v2h1v4h-2v1h-2v3h-3v1h-4v-1H7v-3H5v-1H3V7h1V5h4Z"
      />
      <path fill="#ff7290" d="M10 3h4v4h5v3h-4v4H9v-4H5V7h5Z" />
      <path fill="#ffe1ce" d="M10 3h3v1h-2v2h-1ZM5 7h3v1H6v1H5Z" />
      <path fill="#ffde55" d="M10 7h4v4h-4Z" />
    </g>
    <g v-else-if="index === 2">
      <path
        fill="#273c53"
        d="M1 17h2v-2h2v-3h2V9h3V6h2V4h6v2h2v5h-1v3h2v2h2v4h-2v1H3v-1H1Z"
      />
      <path
        fill="#738aa8"
        d="M3 17h3v-1h13v1h2v2H3Zm4-5h2v-1h7v1h1v2H7Zm5-5h2V6h4v3h-6Z"
      />
      <path
        fill="#bee1eb"
        d="M4 17h2v-1h9v1H9v1H4Zm4-5h1v-1h6v1h-4v1H8Zm4-5h2V6h3v1h-2v1h-3Z"
      />
      <path fill="#27bad8" d="M2 5h1V3h1V1h1v2h1v2h1v3H6v1H3V8H2Z" />
    </g>
    <g v-else>
      <path
        fill="#e37628"
        d="M11 1h2v4h-2ZM3 4h2v2h2v2H5V6H3Zm14 2h2V4h2v2h-2v2h-2ZM6 10h2V8h2V7h4v1h2v2h2v6H6Z"
      />
      <path fill="#ffe461" d="M8 11h2V9h4v2h2v5H8Z" />
      <path
        fill="#25495a"
        d="M1 12h2v-2h2v2h2v2h2v2h5v-2h3v-2h2v-2h2v2h2v10H1Z"
      />
      <path fill="#57af89" d="M3 13h2v1h2v2h2v1H3Zm14 2h2v-2h2v4h-4Z" />
      <path fill="#61c5df" d="M3 18h18v2H3Z" />
      <path fill="#ffcf60" d="M10 17h4v1h-4Zm-1 2h6v1H9Z" />
    </g>
  </svg>
</template>
