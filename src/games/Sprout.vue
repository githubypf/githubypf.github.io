<script setup lang="ts">
defineProps<{ crop: string }>()
</script>
<template>
  <svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <g v-if="crop === '芽'">
      <path
        fill="#24472b"
        d="M1 7h6v1h2v2h2v2h1V8h2V6h2V5h7v7h-2v2h-2v1h-5v6h-4v-5H5v-1H3v-2H1Z"
      />
      <path
        fill="#65b839"
        d="M3 9h4v1h2v2h2v3H6v-2H4v-2H3Zm10 4V9h2V7h6v4h-2v2Z"
      />
      <path fill="#d1f460" d="M3 9h4v1h2v2H6v-1H3Zm11 2V8h2V7h5v2h-4v2Z" />
    </g>
    <g v-else-if="crop === '胡萝卜'">
      <path fill="#2c4727" d="M11 9V3h2V1h4v4h2V3h4v6h-3v2h2v3h-6Z" />
      <path fill="#6abe37" d="M13 8V3h2v5h2V7h2V5h2v3h-2v2h-4Z" />
      <path
        fill="#593022"
        d="M1 23v-5h1v-3h2v-3h2V9h3V7h5v2h2v2h2v5h-3v2h-3v2H9v1H6v2Z"
      />
      <path
        fill="#ee651d"
        d="M3 21v-5h2v-3h2v-3h3V9h4v2h2v4h-2v2h-3v1H8v2H6v1Z"
      />
      <path fill="#ffa839" d="M3 20v-3h2v-4h2v-3h3V9h4v2h-2v2h-2v2H7v3H5v2Z" />
      <path fill="#b84117" d="M7 11h2v2H7ZM12 15h3v1h-3ZM4 16h2v1H4Z" />
      <path fill="#fff49c" d="M10 10h2v1h-2ZM6 14h2v1H6Z" />
    </g>
    <g v-else-if="crop === '番茄'">
      <path
        fill="#602a28"
        d="M5 6h14v2h2v2h2v8h-2v2h-3v2H6v-2H3v-2H1v-8h2V8h2Z"
      />
      <path
        fill="#cc3540"
        d="M6 8h12v1h2v2h1v6h-2v2h-2v1H7v-1H5v-2H3v-6h1V9h2Z"
      />
      <path fill="#ff5940" d="M5 9h12v2h2v4h-2v2h-2v1H6v-1H4v-2H3v-4h2Z" />
      <path fill="#ffe1af" d="M5 12h2v-2h2v3H7v2H5Z" />
      <path fill="#285932" d="M4 4h6V1h4v4h2V4h5v2h-3v2h-4v3h-3V9H9V8H5V6H4Z" />
      <path fill="#9ad539" d="M7 5h4V2h2v4h4v1h-4v2h-2V7H8Z" />
    </g>
    <g v-else-if="crop === '玉米'">
      <path
        fill="#5c3c1b"
        d="M5 18V9h2V6h3V4h2V2h3V1h6v2h2v7h-2v3h-3v3h-3v2Z"
      />
      <path
        fill="#f3a629"
        d="M7 18v-8h2V7h2V5h2V4h2V3h5v2h1v4h-2v3h-2v3h-3v3Z"
      />
      <path
        fill="#ffe660"
        d="M8 10h3v3H8Zm2-3h3v2h-3Zm3-2h3v2h-3Zm4-2h3v3h-3Zm0 4h3v3h-3Zm-3 3h2v2h-2Zm-3-2h3v2h-3Z"
      />
      <path
        fill="#24532f"
        d="M1 22v-4h2v-6H2V7h3v2h2v3h2v3h3v-2h5v-1h6v3h-3v2h-3v3h-4v2H6v1H1Z"
      />
      <path
        fill="#69b735"
        d="M3 21v-2h2v-7h1v2h2v4h2v-2h3v-1h6v1h-3v2h-3v2H6v1Z"
      />
      <path fill="#b7e343" d="M6 20v-2h3v-2h4v-1h5v1h-4v1h-3v2H8v1Z" />
    </g>
    <g v-else-if="crop === '茄子'">
      <path
        fill="#3c2954"
        d="M1 17h2v-2h3v-3h2V8h2V6h8v2h2v7h-2v3h-3v2h-3v2H4v-1H1Z"
      />
      <path fill="#7945bb" d="M3 18h2v-2h3v-4h2V9h7v2h1v4h-2v2h-2v2h-4v1H4Z" />
      <path fill="#a96dea" d="M4 18h2v-2h2v-3h2V9h5v3h-2v3h-2v2H8v2H4Z" />
      <path fill="#eed1ff" d="M7 16h2v-3h2v3H9v1H7Z" />
      <path
        fill="#23492d"
        d="M9 8V5h3V4h4V2h2V1h4v3h-2v3h2v5h-4v-2h-2v2h-3V9H9Z"
      />
      <path fill="#75ba34" d="M11 7h2V5h4V3h2v3h-1v1h2v2h-2V8h-3v2h-1V8h-3Z" />
    </g>
    <g v-else>
      <path fill="#34552e" d="M9 8V4h2V2h6v3h-3v3Z" />
      <path
        fill="#602f24"
        d="M1 10h2V8h2V6h14v2h2v2h2v8h-2v2h-4v1H7v-1H3v-2H1Z"
      />
      <path fill="#e36118" d="M3 11h1V9h2V8h12v1h2v2h1v6h-2v2H5v-2H3Z" />
      <path
        fill="#ffac23"
        d="M4 16v-5h1V9h3v2H7v5Zm5 1v-7h1V8h4v2h1v7h-1v2h-4v-2Zm8-2V9h2v2h1v4Z"
      />
      <path fill="#ffed83" d="M10 10h2v3h-2ZM5 11h1v2H5Z" />
    </g>
  </svg>
</template>
