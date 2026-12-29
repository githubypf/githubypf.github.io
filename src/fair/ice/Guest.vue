<script setup lang="ts">
defineProps<{ id: number; happy: boolean }>()
</script>
<template>
  <svg
    viewBox="0 0 64 66"
    fill="#432a44"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- Ears and little green sprout -->
    <g v-if="id === 0">
      <path
        d="M7 4h3V1h9v3h4v6h3v18H10V18H7Zm31 24V11h4V6h6V3h9v3h3v8h-4v7h-5v7Z"
      />
      <path
        fill="#fffbed"
        d="M10 5h8v3h3v4h2v16H13V17h-3Zm31 22V12h4V8h5V6h7v7h-4v7h-5v7Z"
      />
      <path
        fill="#ffa1ad"
        d="M14 8h3v5h3v10h-5V14h-1Zm30 14v-8h4v-3h5v2h-3v5h-3v4Z"
      />
    </g>
    <g v-else>
      <g v-for="x of [4, 43]" :key="x" :transform="'translate(' + x + ' 10)'">
        <path d="M0 5h3V2h3V0h6v2h3v3h2v14H0Z" />
        <path
          :fill="id === 1 ? '#de8f52' : '#514058'"
          d="M3 6h3V4h6v3h2v10H3Z"
        />
        <path fill="#f69789" d="M5 10h3V8h4v8H5Z" />
      </g>
      <path
        fill="#357554"
        d="M31 19v-8h-6V8h-4V3h9v3h3v2h3V4h5V2h6v6h-3v3h-7v8Z"
      />
      <path fill="#9adf5d" d="M23 5h5v2h3v3h-5V8h-3Zm14 2h3V5h5v2h-3v2h-5Z" />
    </g>
    <path
      d="M4 29h3v-6h5v-4h7v-3h26v3h7v4h5v6h3v14h-3v4h-5v3h-4v4h4v10H12V54h4v-4h-4v-3H7v-4H4Z"
    />
    <path
      :fill="id === 1 ? '#e79a56' : '#fee0c6'"
      d="M7 30h3v-6h5v-3h6v-2h22v2h6v3h5v6h3v12h-4v3h-5v3h-6v2H22v-2h-6v-3h-5v-3H7Z"
    />
    <path
      :fill="id === 1 ? '#ffbf6b' : '#fffdf3'"
      d="M7 30h3v-6h5v-3h6v-2h22v2h6v3h5v6h3v8h-5v4h-6v3h-6v2H22v-2h-5v-3h-6v-3H7Z"
    />
    <path
      v-if="id === 2"
      d="M11 30h3v-3h10v3h2v7h-3v3h-9v-2h-3Zm27 0h2v-3h10v3h3v8h-3v2h-9v-3h-3Z"
    />
    <path
      v-if="id === 1"
      fill="#ffefc3"
      d="M22 37h4v-3h12v3h4v6h-3v3H25v-3h-3Z"
    />
    <g :fill="id === 2 ? '#fff' : '#432a44'">
      <path
        v-if="happy"
        d="M15 35v-4h3v-3h4v3h3v4h-3v-2h-4v2Zm24 0v-4h3v-3h4v3h3v4h-3v-2h-4v2Z"
      />
      <path v-else d="M17 29h6v7h-6Zm24 0h6v7h-6Z" />
      <path
        v-if="!happy && id === 2"
        fill="#2c1e39"
        d="M18 30h5v6h-5Zm23 0h5v6h-5Z"
      />
      <path v-if="!happy" fill="#fff" d="M19 30h2v2h-2Zm23 0h2v2h-2Z" />
    </g>
    <path fill="#ff9297" d="M11 37h8v4h-8Zm34 0h8v4h-8Z" />
    <path
      d="M29 34h6v3h-2v2h-2v-2h-2Zm-4 4h3v2h3v-2h2v2h3v-2h3v3h-3v2h-8v-2h-3Z"
    />
    <path v-if="happy" fill="#f46972" d="M29 41h6v4h-6Z" />
    <path
      :fill="['#ff7688', '#70cfb4', '#a7a5ff'][id]"
      d="M18 50h6v2h16v-2h6v5h4v6H14v-6h4Z"
    />
    <path fill="#fffde1" d="M26 52h4v2h4v-2h4v4h-2v2h-8v-2h-2Z" />
    <g v-for="x of [5, 44]" :key="x" :transform="'translate(' + x + ' 54)'">
      <path d="M0 3h3V0h9v3h3v7h-3v2H3v-2H0Z" />
      <path
        :fill="id === 1 ? '#ffbf6b' : id === 2 ? '#514058' : '#fffdf3'"
        d="M3 4h2V3h5v1h2v5H3Z"
      />
    </g>
  </svg>
</template>
