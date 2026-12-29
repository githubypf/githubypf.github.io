<script setup lang="ts">
import { useId } from 'vue'
const id = useId()
// Fixed lake ripples keep the glints in place between throws.
const glints = Array.from({ length: 88 }, (_, i) => {
  const y = (7 * i) % 49
  const x = 201 + Math.round(Math.sin(i * 113) * (0.46 * y + 7))
  return { x, y: 78 + y, w: 3 + ((i * 19) % 12) }
})
</script>
<template>
  <svg viewBox="0 0 320 144" shape-rendering="crispEdges" aria-hidden="true">
    <defs>
      <linearGradient :id="id + '-sky'" x2="0" y2="100%">
        <stop stop-color="#795b9f" />
        <stop offset=".25" stop-color="#d282ab" />
        <stop offset=".61" stop-color="#ffa48c" />
        <stop offset="1" stop-color="#ffe394" />
      </linearGradient>
      <linearGradient :id="id + '-water'" x2="0" y2="100%">
        <stop stop-color="#f8a389" />
        <stop offset=".42" stop-color="#c87d9d" />
        <stop offset=".74" stop-color="#776ba8" />
        <stop offset="1" stop-color="#494b8b" />
      </linearGradient>
    </defs>
    <path :fill="'url(#' + id + '-sky)'" d="M0 0H320V79H0Z" />
    <path
      fill="#f3a5ab"
      d="M0 17h9v-5h11V7h16V4h9v4h7v3h15v6h24v4h19v3H0Zm126-2h10v-3h9V8h20v4h5v2h11v2h-55Zm123 14h16v-4h13v-6h10v-4h16v-5h16v24h-71Z"
    />
    <path
      fill="#ffd29d"
      d="M0 22h45v-2h18v2h34v3H27v3H0Zm77 8h46v2H77Zm173 2h30v-3h40v8h-25v-2h-45ZM139 15h27v2h-27Z"
    />
    <circle cx="205" cy="54" r="32" fill="#ffbf72" opacity=".34" />
    <circle cx="205" cy="54" r="24" fill="#ffd47a" opacity=".65" />
    <circle cx="205" cy="54" r="19" fill="#fff3ac" />
    <path fill="#ffaf7a" d="M169 57h35v1h-35Zm46 4h27v2h-27Zm-44 4h44v2h-44Z" />
    <path
      fill="#b55f78"
      d="M0 44h35v5h19v4h15v4h16v-6h9v-4h11v-4h12v5h7v4h9v5h8v3h12v4h21v6h16v7H0Zm221 31h9v-6h12v-5h9v-5h7v-6h9v-3h7v4h7v4h5v-6h10v-5h11v-6h13v35Z"
    />
    <path
      fill="#784c78"
      d="M0 39h19v5h12v5h9v6h8v3h17v6h8v3h24v-4h8v-4h12v-2h10v5h13v5h12v5h12v6H0ZM249 76v-5h12v-4h17v-6h12v-5h9v-4h21v26Z"
    />
    <path
      fill="#49375d"
      d="M0 56h18v5h19v4h16v3h12v3h14v4h13v4H0ZM235 78v-3h14v-3h8v-3h17v-3h15v-4h11v-4h20v21Z"
    />
    <g
      v-for="i in 12"
      :key="i"
      :transform="
        'translate(' +
        (i < 8 ? i * 7 - 5 : 220 + i * 8) +
        ' ' +
        (i < 8 ? 38 + i * 3 : 64 - i * 2) +
        ')'
      "
    >
      <path
        fill="#49375d"
        d="M5 0h2v5h2v4h2v3H9v2h2v3h2v2h-3v2h2v3h2v2H0v-3h2v-3H0v-2h2v-3h2v-3H2V9h2V5h1Z"
      />
    </g>
    <!-- Light on the far shore -->
    <g transform="translate(255 24)">
      <path
        fill="#442f50"
        d="M0 45h2V31h1V15H1v-3h2V6h2V3h3V0h2v3h3v3h2v6h2v3h-2v16h1v14h2v3H0Z"
      />
      <path fill="#fff0a9" d="M5 8h8v4H5Z" />
      <path fill="#ffd498" d="M5 16h6v15h1v13H4V32h1Z" />
      <path fill="#ca5b5c" d="M5 23h6v7H5ZM4 37h8v7H4ZM6 5h6v1H6Z" />
      <path fill="#f9edab" d="M4 10l-45 -8v15Z" opacity=".24" />
    </g>
    <path :fill="'url(#' + id + '-water)'" d="M0 78h320v66H0Z" />
    <path fill="#fcb684" d="M112 78h137v2H112Zm64 4h74v1h-74Z" />
    <path
      fill="#584977"
      d="M0 78h86v2H0Zm2 5h58v2H2Zm238-5h82v3h-82Zm18 5h52v2h-52Z"
    />
    <rect
      v-for="n in 90"
      :key="n"
      :x="(49 * n) % 320"
      :y="79 + ((11 * n) % 62)"
      :width="((7 * n) % 24) + 2"
      height="1"
      :fill="n % 3 ? '#ffc6ac' : '#724976'"
      opacity=".55"
    />
    <g class="sunpath">
      <rect
        v-for="(g, i) in glints"
        :key="i"
        :x="g.x"
        :y="g.y"
        :width="g.w"
        :height="i % 3 ? 1 : 2"
        :fill="i % 3 ? '#fff39c' : '#ffb566'"
      />
    </g>
    <g class="gulls" fill="#55345c">
      <path
        v-for="d in ['116 25', '96 34', '133 37']"
        :key="d"
        :transform="'translate(' + d + ')'"
        d="M0 0h4v1h2v2h2V1h2V0h4v1h-3v1H9v2H5V2H3V1H0Z"
      />
    </g>
    <path
      fill="#332e52"
      d="M0 109h14v-4h18v4h11v4h8v6h9v7h6v4h18v5h20v5h9v4H0ZM231 144v-3h23v-5h21v-6h9v-4h11v-6h11v-4h14v28Z"
    />
    <path
      fill="#946181"
      d="M0 109h15v-3h16v4h10v3h-7v-2H8v3H0ZM41 116h8v4h9v4H47v-4h-6ZM300 119h9v-3h11v2h-8v4h-12ZM279 135h9v-5h10v2h-7v5h-12Z"
    />
    <g
      v-for="d in ['2 98', '55 116', '86 123', '267 122', '297 107', '311 96']"
      :key="d"
      :transform="'translate(' + d + ')'"
    >
      <path
        fill="#2c304e"
        d="M0 9h3v3h2V2h2v10h2V7h2V4h2v8h-2v6H4v-3H2v-3H0Z"
      />
      <path fill="#ffab70" d="M4 0h4v5H4Z" />
    </g>
    <slot />
  </svg>
</template>
<style scoped>
.sunpath {
  animation: light 2s steps(6) infinite alternate;
}
@keyframes light {
  to {
    opacity: 0.68;
    transform: translateX(-3px);
  }
}
</style>
