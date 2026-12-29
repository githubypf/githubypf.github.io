<script setup lang="ts">
import { useId } from 'vue'
import ShellArt from './ShellArt.vue'
defineProps<{ theme: number }>()
const id = useId()
const kelp = [
  [5, 125, 1.3],
  [23, 129, 0.8],
  [50, 130, 0.45],
  [91, 126, 0.36],
  [193, 132, 0.3],
  [232, 133, 0.48],
  [275, 130, 0.78],
  [307, 126, 1.45],
  [319, 123, 0.85],
]
const colors = [
  [
    '#8ffff1',
    '#22b8d5',
    '#126092',
    '#9bdb4c',
    '#0c8972',
    '#05716a',
    '#ffd384',
    '#ffe8ab',
  ],
  [
    '#5576cc',
    '#284799',
    '#111839',
    '#55e0de',
    '#2f7bbc',
    '#574fb8',
    '#494484',
    '#7873b8',
  ],
  [
    '#9df4ef',
    '#35beda',
    '#424484',
    '#ffbb81',
    '#e35175',
    '#873a71',
    '#fcaa88',
    '#ffcf9b',
  ],
]
// Fixed seed keeps the little pebbles, bubbles and specks in the same places.
let seed = 66
const rand = (n: number) =>
  Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
const stones = Array.from({ length: 133 }, () => ({
  x: rand(320),
  y: 126 + rand(23),
  r: rand(5) + 1,
}))
const motes = Array.from({ length: 67 }, () => ({ x: rand(320), y: rand(119) }))
const bubbles = Array.from({ length: 19 }, (_, i) => ({
  x: [19, 78, 185, 286][i % 4] + rand(19),
  r: 1 + rand(4) * 0.5,
  delay: -rand(160) / 10,
  duration: 7 + rand(9),
}))
</script>
<template>
  <g
    :style="{
      '--leaf': colors[theme][3],
      '--stem': colors[theme][4],
      '--shade': colors[theme][5],
    }"
  >
    <defs>
      <linearGradient :id="id + 'water'" x2="0" y2="1">
        <stop :stop-color="colors[theme][0]" />
        <stop offset=".42" :stop-color="colors[theme][1]" />
        <stop offset="1" :stop-color="colors[theme][2]" />
      </linearGradient>
      <linearGradient :id="id + 'light'" x2="0" y2="1">
        <stop stop-color="#fffdd5" stop-opacity=".46" />
        <stop offset="1" stop-color="#fffdd5" stop-opacity="0" />
      </linearGradient>
      <g :id="id + 'sprig'">
        <path
          fill="var(--shade)"
          d="M-3 0v-12h-5v-6h-3v-6h-3v-9h4v3h4v4h3v7h2v-15h-3v-10h-2v-13h4v4h3v8h2v14h3v-6h3v-5h4v12h-2v5H7v5H3v9h3v-4h5v-4h3v8h-3v6H6v5Z"
        />
        <path
          fill="var(--stem)"
          d="M-1 0v-17h-4v-3h-3v-6h-3v-5h2v3h4v5h3v4h3v-20h-3v-8h-2v-8h2v5h2v7h2v18h3v-5h3v-6h3v6h-2v5H6v3H2v14h3v-3h4v-3h3v3h-2v4H6v3H2v4Z"
        />
        <path
          fill="var(--leaf)"
          d="M-5-56h2v7h-2Zm-8 24h3v3h-3Zm23-9h2v6h-2ZM-8-27h3v4h-3Zm20 9h2v4h-2Z"
        />
      </g>
      <g :id="id + 'coral'" fill="none" stroke-width="5">
        <path
          stroke="#8f385c"
          d="M0 0v-9h-10v-9h-4v-7m14 16v-24m0 14h10v-13M0-5h14v-5h4v-8M0-24h-6v-8"
        />
        <path
          :stroke="theme === 1 ? '#bd83ff' : '#ff7169'"
          transform="translate(-1 -2)"
          d="M0 0v-9h-10v-9h-4v-7m14 16v-24m0 14h10v-13M0-5h14v-5h4v-8M0-24h-6v-8"
        />
        <path
          stroke="#ffd7a3"
          stroke-width="3"
          d="M-15-27v4m8-11v4m6-5v4m10-3v4m8 10v4"
        />
      </g>
      <g :id="id + 'rock'">
        <path fill="#2c365d" d="M-20 0v-6h4v-6h5v-6H6v3h8v4h3v6h4V0Z" />
        <path fill="#565589" d="M-18-3v-4h5v-6h5v-3H5v3h6v4h4v6H5v-3H0v3Z" />
        <path fill="#8881b6" d="M-13-10v-4h5v-2H5v3H2v3H-4v4h-7v-4Z" />
        <path fill="#c6bcdd" d="M-10-13h5v2h-5Zm6-2h6v2h-6Z" />
      </g>
    </defs>
    <rect width="320" height="148" :fill="'url(#' + id + 'water)'" />
    <path
      :fill="colors[theme][2]"
      opacity=".4"
      d="M0 46h13v13h10v19h15v-7h10v13h11v9h19v10h24v7h23v10h91v-12h15V98h12V86h17v6h12V80h19V60h13V45h16v91H0Z"
    />
    <g :fill="'url(#' + id + 'light)'" class="light">
      <path
        d="M34 0h19L19 128H-7ZM65 0h5L31 128H16ZM114 0h38L94 128H24ZM158 0h9L115 128H73ZM252 0h13l39 128h-32ZM192 0h21l18 128h-51Z"
      />
    </g>
    <g fill="#eafff3">
      <path
        opacity=".6"
        d="M0 0h320v3h-22v2h-31V3h-42v2h-30v2h-13V4h-31V2h-18v3H93V3H54v3H32V4H0Z"
      />
      <path
        class="shimmer"
        d="M18 7h15v1H18Zm27 4h26v1H45Zm45-3h18v1H90Zm15-2h13v1h-13Zm57 4h27v1h-27Zm46-3h16v1h-16Zm68 1h25v1h-25Z"
      />
      <rect
        v-for="(p, i) in motes"
        :key="i"
        :x="p.x"
        :y="p.y"
        width="1"
        height="1"
        opacity=".5"
      />
    </g>
    <g v-if="theme === 1" opacity=".8">
      <g class="jelly">
        <path
          stroke="#bfaeff"
          stroke-width="1.5"
          fill="none"
          d="M-6 0v5h2v3h-2v4M-2 0v9h1v5h-2v3M2 0v10h2v4M6 0v5h-1v2h2v4"
        />
        <path
          fill="#8969dd"
          d="M-10 1v-5h2v-3h3v-2H5v2h3v3h2v5H7v2H3V1h-1v2h-4V1h-1v2h-4V1Z"
        />
        <path
          fill="#f3a5ff"
          d="M-10 0v-4h2v-3h3v-2H5v2h3v3h2v4H7v-1H4v1h-8v-1h-3v1Z"
        />
        <path fill="#fff5ff" d="M-7-4v-2h3v2Zm4-4h6v2h-6Z" />
      </g>
    </g>
    <g opacity=".42">
      <use
        v-for="i in 21"
        :key="i"
        :href="'#' + id + 'sprig'"
        :transform="`translate(${(i * 47) % 320} 125) scale(${0.18 + ((i * 9) % 14) / 35})`"
      />
    </g>
    <path
      :fill="colors[theme][6]"
      d="M0 118h33v2h14v4h65v-2h32v3h61v-4h45v-2h43v-4h27v33H0Z"
    />
    <path
      :fill="colors[theme][7]"
      d="M0 136h51v-4h23v-5h42v-2h15v2h38v3h27v-3h50v4h39v-7h35v24H0Z"
    />
    <rect
      v-for="(s, i) in stones"
      :key="i"
      :x="s.x"
      :y="s.y"
      :width="s.r"
      height="1.5"
      :fill="i % 3 === 0 ? '#fffbd9' : '#62254a'"
      :opacity="i % 3 === 0 ? 0.55 : 0.23"
    />
    <g
      v-for="(p, i) in kelp"
      :key="i"
      :transform="'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')'"
    >
      <g class="sway" :style="{ animationDelay: -i + 's' }">
        <use :href="'#' + id + 'sprig'" />
      </g>
    </g>
    <use
      v-for="pos in ['0 130', '33 126', '268 130', '314 125']"
      :key="pos"
      :href="'#' + id + 'rock'"
      :transform="'translate(' + pos + ')'"
    />
    <use
      v-if="theme === 2"
      :href="'#' + id + 'coral'"
      transform="translate(49 126) scale(1.3)"
    />
    <use
      v-if="theme === 2"
      :href="'#' + id + 'coral'"
      transform="translate(267 133) scale(.8)"
    />
    <use :href="'#' + id + 'coral'" transform="translate(295 130)" />
    <use :href="'#' + id + 'coral'" transform="translate(18 134) scale(.7)" />
    <use
      v-for="p in ['43 134', '83 134', '245 129', '285 137']"
      :key="p"
      :href="'#' + id + 'rock'"
      :transform="'translate(' + p + ') scale(.55)'"
    />
    <g v-if="theme === 2" transform="translate(225 133)">
      <path
        fill="#853f74"
        d="M-10 0v-5h-3v-8h6v6h3v-14h7v10h2v-6h7v8h-2v5H6v4Z"
      />
      <path
        fill="#ffac46"
        d="M-9-2v-5h-3v-6h4v5h3v4h2v-16h5v15h2v-5h2v-6h5v6H9v5H5v3Z"
      />
      <path fill="#fff5a8" d="M-13-14h6v3h-6Zm9-8h7v3h-7Zm9 4h7v3H5Z" />
    </g>
    <path fill="#633363" opacity=".26" d="M61 139h18v2H61ZM197 135h19v2h-19Z" />
    <ShellArt
      :index="theme === 1 ? 3 : 0"
      x="195"
      y="118"
      width="22"
      height="19"
    />
    <ShellArt
      :index="theme === 2 ? 2 : 1"
      x="61"
      y="124"
      width="19"
      height="17"
    />
    <path
      v-if="theme === 1"
      fill="#87ffff"
      class="shimmer"
      d="M183 115h3v-3h2v3h3v2h-3v3h-2v-3h-3ZM218 101h3v-3h2v3h3v2h-3v3h-2v-3h-3Z"
    />
    <g
      v-for="(b, i) in bubbles"
      :key="i"
      :transform="'translate(' + b.x + ' 121)'"
    >
      <g
        class="bubble"
        :style="{
          animationDuration: b.duration + 's',
          animationDelay: b.delay + 's',
        }"
      >
        <circle
          :r="b.r"
          fill="#fff"
          fill-opacity=".08"
          stroke="#dcfdff"
          stroke-width=".55"
          shape-rendering="geometricPrecision"
        />
        <rect
          :x="-b.r * 0.75"
          :y="-b.r * 0.62"
          width="1"
          height="1"
          fill="white"
        />
      </g>
    </g>
  </g>
</template>
<style scoped>
.light {
  animation: light 10s ease-in-out infinite alternate;
}
.sway {
  animation: sway 4.5s ease-in-out infinite alternate;
}
.jelly {
  transform: translate(262px, 54px);
  animation: jelly 7s ease-in-out infinite alternate;
}
@keyframes jelly {
  45% {
    transform: translate(252px, 37px) scale(0.93, 1.05);
  }
  to {
    transform: translate(238px, 46px);
  }
}
.shimmer {
  animation: shimmer 3.5s ease-in-out infinite alternate;
}
.bubble {
  animation: float linear infinite;
  opacity: 0;
}
@keyframes light {
  from {
    transform: skewX(-4deg);
    opacity: 0.7;
  }
  to {
    transform: skewX(5deg);
  }
}
@keyframes sway {
  from {
    transform: skewX(-5deg);
  }
  to {
    transform: skewX(5deg);
  }
}
@keyframes shimmer {
  50% {
    opacity: 0.25;
    transform: translateX(-6px);
  }
}
@keyframes float {
  0% {
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  40% {
    transform: translate(4px, -54px);
  }
  70% {
    transform: translate(-3px, -88px);
  }
  95% {
    opacity: 0.65;
  }
  100% {
    opacity: 0;
    transform: translate(3px, -122px);
  }
}
</style>
