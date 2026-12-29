<script setup lang="ts">
import { useId } from 'vue'
const sky = useId()
</script>
<template>
  <div class="sand" aria-hidden="true">
    <svg
      class="grain"
      viewBox="0 0 320 144"
      preserveAspectRatio="none"
      shape-rendering="crispEdges"
    >
      <path
        v-for="i in 118"
        :key="i"
        :transform="
          'translate(' +
          ((i * 67) % 320) +
          ' ' +
          (70 + ((i * i * 17) % 74)) +
          ')'
        "
        :fill="i % 3 ? '#e8a659' : '#fff4bd'"
        d="M0 0h2v1H0Zm3-1h1v1H3Z"
      />
      <path fill="#f1bf6d" d="M0 93h10v2h8v3h8v2h14v4h12v4h6v4h-8v2H31v-3H0Z" />
    </svg>
    <svg
      class="horizon"
      viewBox="0 0 320 72"
      preserveAspectRatio="xMidYMin slice"
      shape-rendering="crispEdges"
    >
      <defs>
        <linearGradient :id="sky" x2="0" y2="1">
          <stop stop-color="#57c3ff" />
          <stop offset="1" stop-color="#d7faff" />
        </linearGradient>
      </defs>
      <rect width="320" height="48" :fill="'url(#' + sky + ')'" />
      <circle cx="106" cy="21" r="15" fill="#ffffcd" opacity=".35" />
      <circle cx="106" cy="21" r="11" fill="#fffbc0" />
      <circle cx="106" cy="21" r="9" fill="#ffdb59" />
      <g
        v-for="pos in ['-7 9', '50 28', '131 6', '173 15', '260 18']"
        :key="pos"
        :transform="'translate(' + pos + ')'"
      >
        <path fill="#c6efff" d="M0 12h51v3H0Z" />
        <path fill="#fffef0" d="M0 11h7V8h6V4h5V1h12v2h4v4h8v3h6v2h5v1H0Z" />
      </g>
      <path
        fill="#4a749a"
        d="M116 22h3v1h2v1h1v-1h2v-1h3v1h-3v2h-4v-1h-4ZM132 28h3v1h2v-1h3v1h-2v1h-4v-1h-2Z"
      />
      <path
        fill="#65afcb"
        d="M0 45V31h24v4h12v3h10v3h13v-3h10v-3h9v4h6v3h17v3Zm183 1v-4h21v-3h12v3h19v-8h14v-3h16v6h12v-5h7v-4h12v-4h24v22Z"
      />
      <path fill="#347fbc" d="M0 44h320v28H0Z" />
      <path fill="#239dd5" d="M0 47h320v24H0Z" />
      <path fill="#25bfd6" d="M0 52h320v20H0Z" />
      <path
        v-for="i in 56"
        :key="i"
        :transform="
          'translate(' + ((i * 73) % 320) + ' ' + (45 + ((i * 13) % 19)) + ')'
        "
        :fill="i % 2 ? '#8aebec' : '#5dd4e8'"
        d="M0 0h9v1H0Z"
      />
      <path
        fill="#36597a"
        d="M189 49v-3h6v-3h8v-4h7v-3h6v-2h10v2h10v3h9v4h6v3h8v3Z"
      />
      <path fill="#389870" d="M197 44v-2h6v-5h5v-2h8v-2h10v2h7v3h9v3h6v3Z" />
      <path fill="#99cf4f" d="M205 40v-3h7v-3h14v2h8v4h-6v-2h-9v2Z" />
      <!-- The striped lighthouse and a little sailboat. -->
      <g transform="translate(214 4)">
        <path
          fill="#483845"
          d="M0 32v-8h1V13h-2v-2h2V5h2V3h3V0h2v3h3v2h2v6h2v2h-2v11h1v8Z"
        />
        <path fill="#fffdf5" d="M2 25h1V13h8v12h1v6H2Z" />
        <path fill="#f65b45" d="M2 24h1v-6h8v6h1v2H2ZM3 6h2V4h4v2h2v1H3Z" />
        <path fill="#ffed98" d="M3 8h8v3H3Z" />
        <path fill="#454269" d="M6 14h2v3H6Zm0 13h3v5H6Z" />
      </g>
      <g class="boat">
        <path fill="#394460" d="M135 50h26v2h-3v2h-20v-2h-3Zm13-1V27h1v22Z" />
        <path fill="#fff7de" d="M136 48h11V31h-1v3h-2v3h-2v3h-2v3h-2v3h-2Z" />
        <path
          fill="#f6764b"
          d="M150 48V33h2v4h2v3h2v3h2v3h2v2ZM149 27h6v2h-6Z"
        />
      </g>
      <g class="sparkling">
        <path
          v-for="pos in [
            '17 50',
            '53 56',
            '106 48',
            '94 53',
            '116 54',
            '181 50',
            '206 54',
            '238 52',
            '271 47',
            '312 55',
          ]"
          :key="pos"
          :transform="'translate(' + pos + ')'"
          fill="#fffef0"
          d="M-5 0h4v-2h1v2h4v1H0v2h-1V1h-4Z"
        />
      </g>
    </svg>
    <div class="flood">
      <svg
        viewBox="0 0 320 22"
        preserveAspectRatio="none"
        shape-rendering="crispEdges"
      >
        <g
          v-for="i in 6"
          :key="i"
          :transform="'translate(' + (i - 1) * 60 + ' 0)'"
        >
          <path fill="#b8793866" d="M0 1h60v15H50v-2H38v-2h-9v5H18v3H9v-2H0Z" />
          <path fill="#fffef4" d="M0 0h60v14H50v-2H38v-2h-9v5H18v3H9v-2H0Z" />
          <path fill="#81eddf" d="M0 0h60v12H50v-2h-9V8h-9v2h-6v4H14v-2H0Z" />
          <path fill="#25bfd6" d="M0 0h60v5H42v1H29v2H16v1H9V7H0Z" />
          <path
            fill="#fff"
            d="M6 4h8v1H6Zm25-2h9v1h-9Zm11 13h2v2h-2Zm7 1h4v1h-4Z"
          />
        </g>
      </svg>
    </div>
    <svg class="parasol" viewBox="0 0 78 80" shape-rendering="crispEdges">
      <path fill="#955533" d="M23 27h3v47h-3Z" />
      <path
        fill="#583447"
        d="M0 22h6v-5h8v-4h6V9h3V5h3v4h4v3h10v3h8v3h6v4h6v4h6v6h5v8H60v-4h-9v-3H37v-3H24v-2H10v2H0Z"
      />
      <path
        fill="#fff9cd"
        d="M0 24h7v-5h9v-4h5v-4h8v3h9v3h8v3h6v4h6v4h6v6h5v4h-8v-4H50v-3H36v-3H24v-2H0Z"
      />
      <path
        fill="#fd5e50"
        d="M2 26v-3h6v-4h8v-4h5v-4h4v5h-5v4h-4v4h-4v2Zm23 2v-6h2v-6h-2v-5h3v3h5v4h4v6h2v7h-5v-3Zm25 3v-6h-4v-5h-5v-3h5v3h6v4h6v4h6v6h5v4h-8v-4H50Z"
      />
      <path fill="#703b33" d="M4 62h11v3h-1v8H5v-8H4Z" />
      <path fill="#2aafdf" d="M5 63h9v1H5Zm1 3h7v6H6Z" />
      <path fill="#92f0fa" d="M7 67h2v4H7Z" />
    </svg>
  </div>
</template>
<style scoped>
.sand,
.grain,
.horizon,
.flood,
.parasol,
.flood svg {
  position: absolute;
  left: 0;
  pointer-events: none;
}
.sand,
.grain {
  inset: 0;
  width: 100%;
  height: 100%;
}
.grain,
.horizon,
.flood,
.flood svg {
  width: 100%;
}
.horizon {
  top: 0;
  height: 46%;
}
.flood {
  top: 37%;
  height: calc(15% + var(--wave, 0%));
  z-index: 1;
  --foam: clamp(21px, 5.4cqw, 50px);
}
.flood::before {
  content: '';
  position: absolute;
  inset: 0 0 calc(var(--foam) - 5px);
  background: #25bfd6;
}
.flood svg {
  bottom: 0;
  height: var(--foam);
  animation: surf 3s ease-in-out infinite alternate;
}
.parasol {
  left: 0;
  bottom: 16%;
  width: 26%;
  z-index: 2;
}
.boat {
  animation: sailing 18s linear infinite alternate;
}
.sparkling {
  animation: sparkle 2s ease-in-out infinite alternate;
}
@keyframes sailing {
  to {
    transform: translateX(26px);
  }
}
@keyframes surf {
  to {
    transform: translateY(4px);
  }
}
@keyframes sparkle {
  to {
    opacity: 0.35;
    transform: translateX(4px);
  }
}
@container (max-width:520px) {
  .parasol {
    bottom: 20%;
    width: 34%;
    left: -9%;
  }
}
</style>
