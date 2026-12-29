<script setup lang="ts">
defineProps<{ index: number }>()
</script>
<template>
  <svg
    viewBox="0 0 24 24"
    fill="#45334b"
    aria-hidden="true"
    shape-rendering="crispEdges"
  >
    <!-- Sunshine -->
    <g v-if="index === 0">
      <path
        fill="#ed8733"
        d="M11 0h2v3h-2ZM4 2h2v2h2v2H5V5H4ZM18 2h2v3h-1v1h-3V4h2ZM0 11h3v2H0Zm21 0h3v2h-3ZM4 19h2v-2h2v3H6v2H4Zm12-2h2v2h2v3h-2v-2h-2ZM11 21h2v3h-2Z"
      />
      <path
        d="M4 9h1V7h2V5h2V4h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H9v-1H7v-2H5v-2H4Z"
      />
      <path
        fill="#ffa93d"
        d="M5 9h2V7h2V5h6v2h2v2h2v6h-2v2h-2v2H9v-2H7v-2H5Z"
      />
      <path
        fill="#ffdf53"
        d="M5 9h2V7h2V5h6v2h2v2h1v5h-2v2h-2v1H9v-1H7v-2H5Z"
      />
      <path fill="#fff5a6" d="M7 8h2V6h4v1H9v2H7Z" />
      <path d="M8 10h2v3H8Zm6 0h2v3h-2Zm-4 3h4v2h-1v1h-2v-1h-1Z" />
      <path fill="#ff8859" d="M6 13h3v1H6Zm9 0h3v1h-3Z" />
    </g>
    <!-- Sprouting leaf -->
    <g v-else-if="index === 1">
      <path
        d="M1 4h7v1h2v2h2V5h2V3h2V2h7v6h-2v2h-3v2h-4v1h2v1h2v2h1v4h-2v2H7v-2H5v-4h1v-2h2v-1h2v-1H6v-1H3V9H1Z"
      />
      <path
        fill="#6aca79"
        d="M3 6h5v1h2v2h2v2H6V9H3Zm10 5V7h2V5h2V4h4v3h-2v2h-3v2Z"
      />
      <path fill="#cef98b" d="M3 6h5v1h2v1H5V7H3Zm12 2V6h2V4h4v1h-3v2h-2v1Z" />
      <path fill="#bbeb87" d="M7 16h1v-1h3v-4h2v4h3v1h1v4H7Z" />
      <path d="M8 16h2v2H8Zm6 0h2v2h-2Zm-3 2h2v1h-2Z" />
    </g>
    <!-- Drowsy moon -->
    <g v-else-if="index === 3">
      <path
        d="M3 8h2V5h3V3h7v3h-2v5h2v2h3v1h4v3h-2v2h-2v2h-3v1H9v-1H6v-2H4v-3H2v-6h1Z"
      />
      <path
        fill="#f3bd51"
        d="M4 9h2V6h3V4h4v1h-2v7h2v2h4v1h3v2h-2v2h-4v2H9v-2H6v-2H4Z"
      />
      <path
        fill="#ffec98"
        d="M4 9h2V6h3V4h4v1h-2v7h2v2h4v2h-2v2H9v-1H6v-2H4Z"
      />
      <path d="M5 12h3v1H5Zm5 0h2v1h-2Zm-2 2h2v2H8Z" />
      <path fill="#b38be3" d="M18 1h2v2h2v2h-2v2h-2V5h-2V3h2ZM15 8h2v2h-2Z" />
    </g>
    <!-- Calm, rainy and stormy clouds -->
    <g v-else>
      <path d="M1 10h2V8h3V6h2V4h7v2h2v2h3v2h3v6h-2v2H3v-2H1Z" />
      <path
        :fill="index === 2 ? '#b8e3fc' : index === 4 ? '#81aad8' : '#9785c1'"
        d="M2 11h2V9h3V7h2V5h5v2h2v2h4v2h2v4h-2v2H4v-2H2Z"
      />
      <path
        :fill="index === 2 ? '#fff' : index === 4 ? '#c5e1fc' : '#c6b6ef'"
        d="M2 11h2V9h3V7h2V5h5v2h2v2h3v1h2v4H4v-1H2Z"
      />
      <path fill="#ff99a0" d="M4 13h3v2H4Zm13 0h3v2h-3Z" />
      <path v-if="index === 2" d="M6 11h4v1H6Zm8 0h4v1h-4Zm-4 2h4v1h-4Z" />
      <g v-else-if="index === 4">
        <path d="M7 10h2v3H7Zm8 0h2v3h-2Zm-5 4h4v1h-4Z" />
        <path fill="#4297eb" d="M5 19h2v3H5Zm6 1h2v4h-2Zm6-1h2v3h-2Z" />
      </g>
      <g v-else>
        <path d="M6 9h2v1h2v3H8v-2H6Zm12 0v2h-2v2h-2v-3h2V9Zm-8 5h4v1h-4Z" />
        <path fill="#f38532" d="M11 16h6v2h-2v2h1v1h-3v2H9v-2h2v-1H8v-2h3Z" />
        <path fill="#ffe057" d="M11 17h4v1h-2v2h-2v-1h-1v-1h1Z" />
      </g>
    </g>
  </svg>
</template>
