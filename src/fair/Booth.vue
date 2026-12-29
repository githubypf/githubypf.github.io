<script setup lang="ts">
import type { Stall } from './ticket'
defineProps<{ id: Stall }>()
const roofs = {
  scoop: ['#3b78c7', '#70dbe7', '#4079a8'],
  ice: ['#e6678a', '#ffb3af', '#c54866'],
  sky: ['#8550b7', '#c092f2', '#72498f'],
}
</script>
<template>
  <svg viewBox="0 0 94 80" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#35213d" d="M7 9h80v68H7Z" />
    <path fill="#9d4f42" d="M9 10h76v66H9Z" />
    <path fill="#ffb75b" d="M14 13h66v49H14Z" />
    <path fill="#f78051" d="M14 19h66v14H14Z" />
    <path fill="#ffe89a" d="M19 36h5v19h-5Zm11 0h44v18H30Z" />
    <path fill="#f2a766" d="M9 18h3v47H9Zm73 0h2v47h-2Z" />
    <path
      fill="#39203b"
      d="M11 3h72v4h3v5h3v6h3v9h-3v2H5v-2H2v-9h3v-6h3V7h3Z"
    />
    <path :fill="roofs[id][0]" d="M13 5h68v4h3v5h3v5h3v6H4v-6h3v-5h3V9h3Z" />
    <path
      fill="#fff1d2"
      d="M22 5h9v5h-2v5h-2v5H14v-5h3v-5h3V5Zm20 0h10v15H41V5Zm20 0h11v5h2v5h3v5H65v-5h-2v-5h-1Z"
    />
    <path :fill="roofs[id][1]" d="M13 5h68v2H13ZM4 18h86v3H4Z" />
    <g
      v-for="i in 7"
      :key="i"
      :transform="'translate(' + (i * 12 - 7) + ' 21)'"
    >
      <path
        :fill="i % 2 ? roofs[id][2] : '#ffe4ab'"
        d="M0 0h12v5h-2v2H2V5H0Z"
      />
    </g>
    <g v-for="x in [9, 75]" :key="x" :transform="'translate(' + x + ' 27)'">
      <path fill="#5b2b36" d="M3 0h6v4h3v13H9v2H3v-2H0V4h3Z" />
      <path fill="#e44b49" d="M3 4h6v2h2v9H1V6h2Z" />
      <path fill="#ffdb75" d="M4 5h4v10H4Z" />
    </g>
    <slot />
    <path fill="#39203b" d="M2 57h90v10h-4v12H6V67H2Z" />
    <path fill="#ffbd60" d="M4 59h86v5H4Z" />
    <path fill="#fff1b1" d="M4 59h86v2H4Z" />
    <path :fill="roofs[id][0]" d="M8 67h78v10H8Z" />
    <path :fill="roofs[id][1]" d="M10 68h74v2H10Z" />
    <path
      fill="#fff0b0"
      v-for="x in [13, 26, 39, 52, 65, 78]"
      :key="x"
      :d="'M' + x + ' 71h3v3h-3Z'"
    />
    <g v-if="id === 'scoop'">
      <path fill="#57364e" d="M25 42h44v10h-3v6H28v-6h-3Z" />
      <path fill="#54c8da" d="M27 44h40v7h-3v5H30v-5h-3Z" />
      <path fill="#fffdee" d="M29 45h32v1H29Zm8-6h3v3h-3Zm16 11h2v2h-2Z" />
      <path fill="#f84e35" d="M31 49h2v-2h10v2h3v-2h4v8h-4v-2h-3v2H33v-2h-2Z" />
      <path fill="#601f38" d="M34 49h2v2h-2Z" />
      <path
        fill="#faf6d2"
        d="M55 32h6v2h3v6h-3v2h-6v-2h-2v-6h2Zm-1 10h2v4h-3v3h-4v-3h3v-3h2Z"
      />
      <path fill="#8accee" d="M56 34h5v5h-5Z" />
    </g>
    <g v-else-if="id === 'ice'">
      <path
        fill="#4a2844"
        d="M32 44h3v-6h3v-4h5v-4h9v4h5v4h3v6h3v6h-4v4h-6v4H41v-4h-6v-4h-3Z"
      />
      <path fill="#fff9ef" d="M35 44h2v-5h3v-4h5v-3h5v3h5v4h3v5h2v3H35Z" />
      <path fill="#e94757" d="M39 39h2v-3h4v-4h5v3h3v3h3v5h-4v-2h-5v4h-5v-6Z" />
      <path fill="#579e9d" d="M35 47h25v2h-4v3h-5v4h-8v-4h-5v-3h-3Z" />
      <path fill="#89d988" d="M48 33h3v-3h5v3h-3v2h-5Z" />
    </g>
    <g v-else>
      <path fill="#48305a" d="M30 43h8v15h-8Zm21-7h9v22h-9Zm-9 13h6v9h-6Z" />
      <path fill="#965ac2" d="M32 45h4v11h-4Zm21-7h5v18h-5Z" />
      <path
        fill="#fa634b"
        d="M32 31h3v5h5v3h-5v3h-3v-3h-6v-3h6Zm11 20h4v5h-4Z"
      />
      <path
        fill="#fff6bd"
        d="M32 35h3v4h-3Zm10-2h3v4h-3Zm3 8h4v4h-4Zm16-9h3v3h-3Zm-9 7h6v2h-6Z"
      />
    </g>
  </svg>
</template>
