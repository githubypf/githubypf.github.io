<script setup lang="ts">
import { useId } from 'vue'
const id = useId()
defineProps<{ won: boolean; moving: boolean }>()
</script>
<template>
  <g :class="{ moving }">
    <defs>
      <linearGradient :id="id + 'air'" x2="0" y2="1">
        <stop stop-color="#6bd7f5" />
        <stop offset="1" stop-color="#fffab4" />
      </linearGradient>
      <linearGradient :id="id + 'water'" x2="0" y2="1">
        <stop stop-color="#b6efd0" />
        <stop offset=".25" stop-color="#6cdbcc" />
        <stop offset=".68" stop-color="#48bac8" />
        <stop offset="1" stop-color="#2889ad" />
      </linearGradient>
      <g :id="id + 'bush'">
        <path
          fill="#206867"
          d="M-25 0v-6h5v-6h7v-4h14v4h8v3h8v5h5v9h-5v4H6v4h-16v-3h-8V6h-7Z"
        />
        <path
          fill="#48a74b"
          d="M-25-3v-6h5v-6h7v-4h14v4h8v3h8v5h5v8h-5v4H6v3H-8V4h-8V1h-9Z"
        />
        <path
          fill="#9ad746"
          d="M-25-4v-5h5v-6h7v-4h14v4h8v3h8v5h-5v4H2v-3h-7v3h-10v-4h-5v3Z"
        />
        <path
          fill="#deef67"
          d="M-23-9v-1h5v-5h6v-4H0v4h5v2H-5v-2h-5v3h-7v3Zm19 0h3v2h-3Zm13 1h3v2H9Z"
        />
      </g>
      <g :id="id + 'lotus'">
        <path fill="#1e7272" d="M-21 0h40v2h-5v2h-28V3h-7Z" />
        <path fill="#74c54b" d="M-21-1h5v-3h9v-2H8v2h6v2h6v3H9v2H-8V1h-13Z" />
        <path fill="#c6ef56" d="M-18-1h5v-2h9v2h-6v2h-8Z" />
        <path
          fill="#b73963"
          d="M-12-9h7v-4h3v-4h4v4h3v4h7v5H9v3H5v2H-5v-2h-4v-3h-3Z"
        />
        <path
          fill="#ff79a1"
          d="M-11-8h4v2h3v-5h3v-4h2v4h3v5h3v-2h4v3H8v3H4v2h-8v-2h-4v-3h-3Z"
        />
        <path
          fill="#ffd9cd"
          d="M-11-8h5v3h3v2h-5v-2h-3Zm9 0v-3h1v-3h2v3h1v3Zm5 3h3v-3h5v3H8v2H3Z"
        />
        <path fill="#fff175" d="M-3-7h6v4h-6Z" />
      </g>
      <g :id="id + 'reed'">
        <path
          fill="#1b6058"
          d="M0 0v-12h-2v-8h-2v-5h5v7h2v7h2v-18h3v18h3v-4h4v-5h4v5h-3v5h-3v4h-3v6Z"
        />
        <path
          fill="#a5da50"
          d="M1 0v-12h-2v-8h2v6h2v6h1v8Zm5-7v-19h1v19Zm3 1h2v-5h2v-3h2v4h-2v4h-2v5H9Z"
        />
        <path fill="#873c36" d="M4-39h5v13H4Z" />
        <path fill="#f3a437" d="M5-39h3v9H5Z" />
      </g>
    </defs>
    <path :fill="'url(#' + id + 'air)'" d="M0 0h320v68H0Z" />
    <path
      fill="#fffaab"
      d="M212 6h12v2h5v4h3v4h2v12h-2v4h-3v3h-5v2h-12v-2h-5v-3h-3v-4h-2V16h2v-4h3V8h5Z"
    />
    <path
      fill="#ffda59"
      d="M213 8h10v2h5v4h2v4h2v8h-2v5h-3v2h-5v2h-9v-2h-5v-4h-2V17h2v-5h5Z"
    />
    <path
      fill="#fffdeb"
      d="M24 24h9v-6h7v-6h18v5h8v4h7v5H24Zm54-12h9V8h11v4h6v2H78Zm100 19h8v-4h6v-7h12v3h9v5h9v4h-44Zm67-14h7v-5h6V9h13v6h7v3h-33Z"
    />
    <path
      fill="#8dc4c1"
      d="M0 29h20v7h26v6h14v-5h15v-6h15v6h12v5h16v-5h7v-5h9v-6h7v-6h12v6h9v7h8v5h8v5h15v4h51v-7h10v-7h10v-5h14v5h11v7h31v26H0Z"
    />
    <path
      fill="#fffdd5"
      d="M125 35v-3h9v-6h7v-6h12v6h9v6h-8v-2h-8v4h-8v-3h-4v4Z"
    />
    <path
      fill="#6dac93"
      d="M0 33h12v-4h17v6h14v6h17v5h14v6h25v-4h18v3h13v3h49v-5h14v-5h13v-6h19v4h15v5h9v-5h17v-6h20v-6h34v37H0Z"
    />
    <g
      v-for="i in 33"
      :key="i"
      :transform="
        'translate(' +
        (i * 10 - 10) +
        ' 64) scale(1 ' +
        (0.4 + ((i * 7) % 5) * 0.11 + Math.abs(17 - i) / 25) +
        ')'
      "
    >
      <path
        :fill="i % 3 ? '#3b9078' : '#449f7b'"
        d="M0-22h2v4h2v4h2v2H4v3h3v3h2v3H3v4h-6v-4h-5v-3h3v-4h3v-2h-3v-3h3v-4h2Z"
      />
    </g>
    <path fill="#b2de52" d="M0 54h32v3h53v2h48v3h71v-2h31v-4h39v-4h46v17H0Z" />
    <path :fill="'url(#' + id + 'water)'" d="M0 65h320v81H0Z" />
    <path
      fill="#298e85"
      d="M0 65h145v2H0Zm205 0h115v3H205Zm22 4h43v2h-43ZM0 68h62v2H0Z"
    />
    <path
      fill="#fff9bd"
      d="M195 65h40v2h-40Zm9 4h26v1h-26Zm6 4h13v2h-13Zm-13 3h19v1h-19Zm11 3h12v1h-12Z"
    />
    <g class="waves">
      <rect
        v-for="i in 84"
        :key="i"
        :x="(i * 131) % 315"
        :y="69 + ((i * 31) % 76)"
        :width="3 + ((i * 29) % 14)"
        :height="i % 5 ? 1 : 2"
        :fill="i % 3 ? '#bcffee' : '#257c97'"
        opacity=".55"
      />
    </g>
    <g
      v-for="side in ['', 'translate(320 0) scale(-1 1)']"
      :key="side"
      :transform="side"
    >
      <path fill="#236976" d="M0 45h28v14h23v5h26v5h14v4H64v5H41v5H12v3H0Z" />
      <path fill="#75bc4d" d="M0 44h28v12h23v7h25v3h8v4H59v5H36v5H0Z" />
      <path fill="#cdf065" d="M18 72h21v-4h12v-3h20v2h7v2H54v3H42v3H18Z" />
      <use :href="'#' + id + 'bush'" transform="translate(22 57)" />
      <use :href="'#' + id + 'bush'" transform="translate(55 61) scale(.56)" />
      <use :href="'#' + id + 'reed'" transform="translate(5 86)" />
      <use :href="'#' + id + 'reed'" transform="translate(23 81) scale(.62)" />
      <use :href="'#' + id + 'bush'" transform="translate(7 5) scale(1.5)" />
      <use :href="'#' + id + 'bush'" transform="translate(42 -5) scale(.9)" />
      <use :href="'#' + id + 'bush'" transform="translate(6 23) scale(.8)" />
      <use :href="'#' + id + 'reed'" transform="translate(5 150) scale(.88)" />
      <use :href="'#' + id + 'reed'" transform="translate(19 151) scale(.52)" />
    </g>
    <use :href="'#' + id + 'lotus'" transform="translate(21 91) scale(.65)" />
    <use :href="'#' + id + 'lotus'" transform="translate(285 82) scale(.7)" />
    <use :href="'#' + id + 'lotus'" transform="translate(229 79) scale(.45)" />
    <use :href="'#' + id + 'lotus'" transform="translate(106 142)" />
    <use :href="'#' + id + 'lotus'" transform="translate(275 141) scale(.9)" />
    <g :transform="won ? 'translate(146 66) scale(1.35)' : 'translate(108 47)'">
      <g class="fly">
        <path fill="#215067" d="M-17 0h12v-2h4v-2h6v5H1v2H-5V2h-12Z" />
        <path fill="#fc4539" d="M-16 0h13v-1H1v2h-17Z" />
        <path
          fill="#f2ffff"
          d="M-13-8h7v2h3v5h-3v-2h-4v-2h-3Zm12 5v-4h5v-3h6v4H6v2H3v2Z"
        />
        <path fill="#ffe47a" d="M2-3h2v2H2Z" />
      </g>
    </g>
    <g v-if="won" fill="#ffec91">
      <path
        v-for="i in 16"
        :key="i"
        :transform="
          'translate(' +
          (((i * 73) % 306) + 7) +
          ' ' +
          (((i * 21) % 68) + 13) +
          ')'
        "
        d="M0-5h2v4h3v2H2v4H0V1h-3v-2h3Z"
      />
    </g>
  </g>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .moving .waves {
    animation: ripple 3s steps(6) infinite alternate;
  }
  .moving .fly {
    animation: hover 2.8s steps(8) infinite alternate;
  }
}
@keyframes ripple {
  to {
    transform: translateX(5px);
    opacity: 0.7;
  }
}
@keyframes hover {
  to {
    transform: translate(9px, -6px);
  }
}
</style>
