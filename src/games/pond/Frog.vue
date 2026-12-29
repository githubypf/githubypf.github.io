<script setup lang="ts">
defineProps<{
  x: number
  y: number
  charge: number
  jump: boolean
  happy: boolean
}>()
</script>
<template>
  <g
    :transform="'translate(' + Math.round(x) + ' ' + Math.round(y) + ')'"
    fill="#193848"
    shape-rendering="crispEdges"
  >
    <path v-if="!jump" fill="#326847" d="M-19-1h36v3h-36Z" />
    <!-- Tucked hind legs stretch out in flight. -->
    <g v-if="jump">
      <path d="M-10-13h12v10h-8v4h-6v3h-9v-2h-4v-4h3v-4h4v3h3v-4h5Z" />
      <path fill="#6ac548" d="M-9-10h8v5h-7v4h-6v3h-7v-2h5v-2h3v-3h4Z" />
    </g>
    <g :transform="'translate(0 ' + Math.round(charge * 0.065) + ')'">
      <path d="M-16-18H9v5h4v11h-27v-3h-4v-9h2Z" />
      <path fill="#59b741" d="M-15-16H6v3h4v8h-23v-3h-3v-5h1Z" />
      <path fill="#fff19c" d="M-6-12H9v3h2v5H-5v-3h-2Z" />
      <path fill="#fffde1" d="M-3-9h9v4h-9Z" />
      <g v-if="jump">
        <path d="M5-12h11v-3h6v7h-3v3H8v-2H5Z" />
        <path fill="#b5ec55" d="M7-10h11v-3h2v4h-3v2H8Z" />
      </g>
      <!-- Round eye caps, creamy chin and highlights. -->
      <path
        d="M-19-22h2v-8h3v-3h9v2h3v3h6v-3h3v-2h9v3h3v10h2v5h-3v3h-5v2h-23v-2h-6v-3h-3Z"
      />
      <path
        fill="#65c345"
        d="M-17-21h2v-8h3v-2h6v2h2v3H6v-3h2v-2h7v3h2v9h2v3h-4v3h-26v-2h-4v-2h-2Z"
      />
      <path
        fill="#a5e849"
        d="M-15-22v-6h3v-3h6v2h2v3H6v-3h2v-2h7v3h2v10h-4v2h-24v-2h-4Z"
      />
      <path
        fill="#ddfc75"
        d="M-14-26v-3h3v-2h4v2h-4v3Zm11 2h8v2h-8Zm10-4h2v-3h5v2h-4v2H7Z"
      />
      <path fill="#fff7c0" d="M-11-16h4v-2H9v1h6v3h-3v2h-22v-2h-3v-2Z" />
      <path fill="#ff8390" d="M-14-20h6v3h-6Zm26 0h5v3h-5Z" />
      <path d="M-3-20h2v2h7v-2h2v3H6v2h-7v-2h-2Z" />
      <path v-if="happy" fill="#ef5e74" d="M0-17h5v2H0Z" />
      <g v-for="a of [-12, 8]" :key="a" :transform="'translate(' + a + ' -29)'">
        <path v-if="happy" d="M0 7V4h2V2h4v2h2v3H6V5H2v2Z" />
        <g v-else>
          <path fill="#fffef1" d="M0 2h2V0h5v2h1v5H0Z" />
          <path d="M3 1h4v1h1v5H3Z" />
          <path fill="#fff" d="M4 2h2v2H4Z" />
        </g>
      </g>
    </g>
    <g v-if="!jump">
      <path d="M-20-10h3v-2h7v3h3v6h3v4h-16Zm22 0h5v6h2v-5h4v6h3v4H0v-5h2Z" />
      <path
        fill="#78cf3f"
        d="M-18-8h3v-2h4v3h2v4h2v2h-11Zm22 0h1v5h2v2H2v-1h2Zm7 1h1v4h2v2h-4Z"
      />
      <path fill="#c4ef60" d="M-17-7h4v2h-4Zm3 4h3v2h-3Z" />
    </g>
    <path
      v-if="happy"
      fill="#fff5a2"
      d="M-22-35h2v3h3v2h-3v3h-2v-3h-3v-2h3Zm43-4h2v3h3v2h-3v3h-2v-3h-3v-2h3Z"
    />
  </g>
</template>
