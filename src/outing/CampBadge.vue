<script setup lang="ts">
defineProps<{ index: number }>()
</script>
<template>
  <svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <g v-if="index === 0">
      <path
        fill="#572e28"
        d="M1 22v-3h2v-2h2v-2h2v-2h2v-2h3v3h-2v2H8v2H6v2H4v2Z"
      />
      <path fill="#c7744c" d="M2 21v-2h2v-2h2v-2h2v2H7v1H5v2H4v1Z" />
      <path
        fill="#613433"
        d="M5 10h2V8h2V6h2V4h2V2h4v2h2v2h2v2h2v5h-2v2h-2v2h-2v2h-2v2h-5v-2H8v-2H6v-2H5Z"
      />
      <path
        fill="#e29151"
        d="M7 11h2V9h2V7h2V5h2V4h2v2h2v2h2v5h-2v2h-2v2h-2v2h-4v-2H9v-2H7Z"
      />
      <path
        fill="#fff1c8"
        d="M7 11h2V9h2V7h2V5h2V4h2v2h2v2h1v3h-3v2h-2v2h-3v2h-2v-2H8v-2H7Z"
      />
      <path
        fill="#ffb562"
        d="M9 10h2V8h3V6h3v2h-2v2h-3v2H9Zm5 1h2V9h2v2h-2v2h-2Z"
      />
      <path fill="#b45931" d="M10 10h2v1h-2Zm4-3h2v1h-2Z" />
    </g>
    <g v-else-if="index === 1">
      <path fill="#2c3157" d="M3 2h18v2h2v16h-2v2H3v-2H1V4h2Z" />
      <path fill="#4a5295" d="M3 4h18v16H3Z" />
      <path
        fill="#b1d5ff"
        d="M7 13h1v-3h2V8h2v2h2v2h3V9h1v6h-3v-2h-2v-2h-2v1H9v3H7Z"
      />
      <path
        fill="#ffea8b"
        d="M5 13h2v2h2v2H7v2H5v-2H3v-2h2Zm5-9h2v2h2v2h-2v2h-2V8H8V6h2Zm7 7h2v2h2v2h-2v2h-2v-2h-2v-2h2Z"
      />
      <path fill="#fff" d="M4 6h1v1H4Zm14 0h1v1h-1Zm-5 11h1v1h-1Z" />
    </g>
    <g v-else>
      <path
        fill="#3c3543"
        d="M5 4h2V2h10v2h2v4h-2v1h3v2h2v9h-2v2H4v-2H2v-9h2V9h3V8H5Z"
      />
      <path fill="#c97b4a" d="M7 4h10v2H7Z" />
      <path fill="#4c969a" d="M9 8h6v3h3v1h2v7h-2v1H6v-1H4v-7h2v-1h3Z" />
      <path fill="#185f6a" d="M7 12h10v2h2v4H6v-4h1Z" />
      <path fill="#c1ef7a" d="M7 13h2v2H7Zm8 3h2v2h-2Zm-4-3h2v2h-2Z" />
      <path fill="#fff9a3" d="M8 16h2v2H8Zm6-4h2v2h-2Zm-3-3h2v2h-2Z" />
      <path fill="#fffcea" d="M5 13h1v4H5Zm1-1h1v1H6Z" />
    </g>
  </svg>
</template>
