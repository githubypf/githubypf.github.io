<script setup lang="ts">
defineProps<{ index: number }>()
</script>
<template>
  <svg viewBox="0 0 28 24" shape-rendering="crispEdges" aria-hidden="true">
    <!-- Scallop with a little heart in the ridges. -->
    <g v-if="index === 0">
      <path
        fill="#582c47"
        d="M1 7h3V4h4V2h4V1h4v1h4v2h4v3h3v7h-3v2h-4v2h-2v2h2v3H8v-3h2v-2H8v-2H4v-2H1Z"
      />
      <path
        fill="#e45873"
        d="M3 8h2V5h4V3h10v2h4v3h2v5h-3v2h-4v2h-2v3h2v2h-8v-2h2v-3h-2v-2H6v-2H3Z"
      />
      <path
        fill="#ffb5a7"
        d="M3 8h2v2h2v2h2v2H6v-2H3ZM6 5h3v2h2v4H9V9H7ZM10 3h8v4h-8ZM19 5h3v4h-2v2h-3V7h2ZM23 8h2v4h-3v2h-3v-2h2v-2h2Z"
      />
      <path
        fill="#fff3cd"
        d="M10 10h3v2h2v-2h3v3h-2v2h-2v1h-1v-1h-1v-2h-2ZM11 20h6v1h-6Z"
      />
    </g>
    <g v-else-if="index === 1">
      <path
        fill="#143a6a"
        d="M12 1h4v3h1v4h9v4h-3v2h-3v4h2v5h-5v-2h-2v-2h-2v2h-2v2H6v-5h2v-4H5v-2H2V8h9V4h1Z"
      />
      <path
        fill="#4089de"
        d="M13 3h2v3h1v4h8v1h-3v2h-3v5h2v3h-2v-2h-2v-2h-4v2h-2v2H8v-3h2v-5H7v-2H4v-1h8V6h1Z"
      />
      <path
        fill="#81e9ff"
        d="M13 5h2v6h6v1h-6v2h-3v-2H7v-1h6ZM10 15h2v2h-2ZM16 15h2v2h-2Z"
      />
      <path fill="#f3ffff" d="M13 11h2v2h-2ZM6 10h2v1H6ZM13 6h1v2h-1Z" />
    </g>
    <g v-else-if="index === 2">
      <path
        fill="#583033"
        d="M1 6h4v2h3V6h3V4h3V2h7v2h3v3h2v9h-3v2h3v4h-3v-2h-3v3h-3v-3h-6v3H8v-3H5v2H2v-4h3v-3H3v-2H1Z"
      />
      <path fill="#c45931" d="M12 7h3V4h5v2h3v2h1v7h-3v3h-8Z" />
      <path
        fill="#ffa73c"
        d="M12 7h3V4h5v2h3v6h-2v3h-4v-2h-2V8h5v3h-2v-1h-1v2h3v-1h1V7h-7v4h-2Z"
      />
      <path fill="#ffedd2" d="M14 5h4v2h-4ZM19 7h2v2h-2Z" />
      <path
        fill="#fa6340"
        d="M3 9h2v2h2V9h2v4H7v2h2v-3h3V9h3v3h2v3h2v3h-3v1H8v-2H6v-4H3Z"
      />
      <path fill="#411e35" d="M8 9h3v5H8ZM13 9h3v5h-3ZM10 16h4v1h-4Z" />
      <path fill="#fff" d="M8 10h2v2H8Zm5 0h2v2h-2Z" />
    </g>
    <g v-else>
      <path
        fill="#41396d"
        d="M3 8h2V5h3V3h12v2h3v3h2v7h-2v4h-3v2h-4v2h-4v-2H8v-2H5v-4H3Z"
      />
      <path
        fill="#ac88ed"
        d="M5 9h2V6h3V5h8v1h3v3h2v5h-3v2H8v-2H5ZM7 17h14v1h-4v2h-6v-2H7Z"
      />
      <path fill="#635db5" d="M7 10h3V8h8v2h3v4h-3v2h-8v-2H7Z" />
      <path fill="#a8e8f9" d="M9 10h2V8h6v2h2v5h-2v2h-6v-2H9Z" />
      <path fill="#fffef0" d="M9 10h2V8h6v2h1v2h-2v2h-6v-2H9Z" />
      <path
        fill="#ffde5b"
        d="M23 1h2v2h2v2h-2v2h-2V5h-2V3h2ZM2 12h1v2h2v1H3v2H2v-2H0v-1h2Z"
      />
    </g>
  </svg>
</template>
