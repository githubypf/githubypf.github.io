<script setup lang="ts">
defineProps<{ dawn: boolean }>()
const pines = [
  [2, 80, 1.4],
  [14, 78, 1],
  [29, 73, 0.8],
  [50, 71, 1],
  [61, 73, 0.7],
  [80, 61, 0.65],
  [109, 57, 0.7],
  [124, 60, 0.85],
  [134, 58, 0.6],
  [173, 51, 0.65],
  [182, 51, 0.9],
  [193, 52, 0.65],
  [317, 42, 0.86],
  [307, 50, 0.6],
  [15, 108, 1.55],
  [31, 103, 1.1],
  [68, 102, 1.23],
  [84, 98, 0.85],
  [101, 86, 1.05],
  [112, 84, 0.8],
  [236, 82, 0.6],
  [248, 86, 0.95],
  [268, 98, 1.4],
  [282, 95, 1],
  [307, 110, 1.45],
  [320, 112, 0.95],
  [258, 128, 1.2],
  [270, 133, 1.1],
  [285, 139, 1.8],
  [307, 150, 1.95],
  [325, 146, 1.5],
  [1, 150, 1.48],
  [51, 151, 1.02],
  [64, 153, 0.85],
  [123, 155, 0.97],
  [141, 152, 1.3],
]
const clusters = [
  [85, 99],
  [128, 90],
  [141, 83],
  [154, 110],
  [20, 110],
  [101, 120],
  [239, 115],
  [280, 107],
  [279, 57],
  [228, 68],
]
</script>
<template>
  <svg
    viewBox="0 0 320 144"
    shape-rendering="crispEdges"
    aria-hidden="true"
    :class="{ dawn }"
  >
    <defs>
      <g id="hike-fir">
        <path fill="#613f37" d="M-2-9h4V1h-4Z" />
        <path
          fill="#155047"
          d="M-1-29h2v3h2v4h2v3h2v2H5v2h2v3h2v2H6v2h3v2h2v2H4v2h-8v-2h-7v-2h2v-2h3v-2h-3v-2h2v-3h2v-2h-2v-2h2v-3h2v-4h2Z"
        />
        <path
          fill="#207857"
          d="M-1-27h2v4h2v4h2v1H2v3h2v2h2v2H2v3h2v2h3v1H0v1h-5v-2h-3v-1h3v-2h2v-3h-4v-1h2v-2h2v-3h-2v-2h2v-3h2Z"
        />
        <path
          fill="#63af4f"
          d="M-1-28h2v5H0v3h-2v2h-3v-2h2v-3h2Zm-2 12h3v2h-2v2h-4v-1h2v-2h1Zm-2 8h2v-2h2v3h-3v1h-4v-1h3Z"
        />
      </g>
      <g id="hike-pebble">
        <path fill="#485659" d="M-5 0v-3h2v-2h5v1h2v2h1v2Z" />
        <path fill="#96a9a0" d="M-4-1v-2h2v-1h4v1h1v2Z" />
        <path fill="#f3edc6" d="M-3-3h2v-1h3v1h-2v1h-3Z" />
      </g>
      <path id="hike-cloud" d="M0 10h6V7h5V3h4V1h11v3h4v3h8v3h6v2H0Z" />
    </defs>
    <!-- A receding skyline behind the trail. -->
    <path fill="var(--high)" d="M0 0h320v85H0Z" />
    <path fill="var(--low)" d="M0 15h320v70H0Z" />
    <path fill="var(--mist)" d="M0 30h320v50H0Z" />
    <g fill="#fffdf0" class="clouds">
      <use href="#hike-cloud" x="6" y="6" />
      <use href="#hike-cloud" x="113" y="1" />
      <use href="#hike-cloud" x="185" y="14" />
      <use href="#hike-cloud" x="278" y="3" />
    </g>
    <g class="sun">
      <path
        fill="#fff4b0"
        d="M238 4h13v2h4v4h3v4h2v12h-2v4h-3v4h-5v2h-12v-2h-4v-4h-3v-4h-2V14h2v-4h3V6h4Z"
      />
      <path
        fill="var(--sun)"
        d="M239 7h11v2h4v5h3v11h-3v4h-4v3h-11v-3h-4v-4h-3V15h2v-4h2V9h3Z"
      />
    </g>
    <path
      fill="#94c2d0"
      d="M0 48L19 32 41 45 63 23 80 38 93 29 120 47 153 15 180 38 200 27 224 39 252 30 277 42 310 18 320 25V84H0Z"
    />
    <path
      fill="#648eaa"
      d="M0 39L21 50 42 38 62 47 94 13 113 32 120 29 150 56 186 32 208 51 228 45 245 55V76H0Z"
    />
    <path
      fill="#447596"
      d="M55 60L94 13 88 34 92 33 81 49 83 48 78 59ZM150 60l36-28-10 15 4-1-11 17Z"
    />
    <path
      fill="#fffdec"
      d="M76 32L94 13 112 31 102 26 104 31 95 24 92 29 90 25 86 31 85 28ZM136 31l17-16 16 13-9-3 1 4-8-7-6 7 1-4Z"
    />
    <path
      fill="#397b78"
      d="M0 51l20 5 15-6 17 10 18-3 21 5 27-16 23 11 19-9 24 9 23-10 15 7 30-10 30 11V86H0Z"
    />
    <path fill="#91d3ce" d="M0 63h64v18H0Z" />
    <path fill="#ddf9dd" d="M16 65h12v1H16Zm20 2h10v1H36ZM26 69h7v1h-7Z" />
    <path
      class="birds"
      fill="#254458"
      d="M49 22h3v1h2v2h-2v-1h-3Zm5 3v-2h2v-1h3v2h-3v1Zm9-8h2v1h3v-2h2v2h-2v1h-4v-1h-1Z"
    />
    <!-- Meadow, terraced cliffs and lookout. -->
    <path
      fill="#508d47"
      d="M0 75h25v-3h25v-3h17v-6h10v-4h12v-4h25v2h16v-3h18v-4h10v-3h30v2h17v3h15v-6h24v-5h12v-5h14v-3h31v3h19v108H0Z"
    />
    <path
      fill="#8bc752"
      d="M0 78h34v-4h30v-6h14v-6h12v-4h32v3h13v-4h19v-5h44v3h24v-6h23v-5h14v-5h14v-3h28v3h19v105H0Z"
    />
    <path
      fill="#b3da5d"
      d="M0 90h23v-7h29v-5h18v5h20v7h25v-9h23v-5h17v-6h21v6h-11v9h-10v7h15v5h15v10h-23v5h-15v5h-28v9H96v-7H56v9H0Zm205-32h18v-6h23v-5h17v-6h13v-3h27v4h17v11h-21v6h-29v6h-65Z"
    />
    <path
      fill="#885744"
      d="M255 64h10v-5h17v-5h19v-6h19v34h-14v5h-17v-4h-14v-6h-20Z"
    />
    <path
      fill="#be7850"
      d="M259 65h9v-5h18v-3h17v-6h12v21h-7v5h-12v4h-9v-4h-13v-5h-15Z"
    />
    <path
      fill="#e69f60"
      d="M259 65h11v-4h8v2h-4v5h-5v4h-5v-5h-5Zm29-8h10v2h-5v5h-5Zm18-5h9v4h-4v9h-5Z"
    />
    <path
      fill="#4a8f4c"
      d="M252 62h11v-6h17v-4h19v-5h21v5h-14v3h-19v4h-17v5h-12v3h-6Z"
    />
    <path
      fill="#489449"
      d="M0 141h17v-5h16v3h35v-4h19v4h43v-7h19v7h66v-8h12v-6h17v-7h25v-4h51v30H0Z"
    />
    <g
      v-for="i in 135"
      :key="i"
      :transform="
        'translate(' + ((i * 79) % 320) + ' ' + (79 + ((i * 41) % 62)) + ')'
      "
    >
      <path fill="#66a847" d="M0 0h3v1H0Zm4-1h1v1H4Z" />
    </g>
    <g
      v-for="([x, y], i) in clusters"
      :key="i"
      :transform="'translate(' + x + ' ' + y + ')'"
    >
      <path fill="#508d44" d="M-6 0h1v3h-1ZM6 1h1v4H6Zm-4-5h1v4H2Z" />
      <path fill="#ff6554" d="M-7 0h1v-1h1v1h1v1h-1v1h-1V1h-1Z" />
      <path fill="#fff6da" d="M5 1h1V0h1v1h1v1H7v1H6V2H5Z" />
      <path fill="#ffe052" d="M1-4h1v-1h1v1h1v1H3v1H2v-1H1Z" />
    </g>
    <!-- A spring spills over the rocks and under the bridge. -->
    <path
      fill="#3a7363"
      d="M187 85h34v13h-5v12h-8v10h-11v8h-18v6h13v10h-28v-6h-10v-8h12v-6h14v-6h9v-7h5v-6h-11V91h4Z"
    />
    <path
      fill="#2f99c1"
      d="M190 87h27v10h-4v11h-8v10h-11v7h-17v10h11v9h-22v-8h-8v-4h11v-6h14v-6h9v-6h6v-11h-12V93h4Z"
    />
    <path
      fill="#6fd9e3"
      d="M193 91h19v9h-6v8h-5v5h-1v-11h-10v-6h3Zm-4 30h6v2h-12v2h-7v-1h10v-2h3Zm-18 9h4v7h6v5h-10Z"
    />
    <path fill="#576662" d="M185 92v-7h3v-5h7v-2h14v3h5v4h5v7Z" />
    <path fill="#6fd9e3" d="M194 82h13v15h-13Z" />
    <path
      fill="#defafa"
      class="water"
      d="M194 82h13v2h-2v6h-2v-6h-4v9h-3v-7h-2Zm-5 15h3v-2h6v2h5v-2h7v3h-21Zm13 8h7v1h-7Zm-36 29h5v1h-5Zm12-7h5v1h-5Z"
    />
    <use
      v-for="pos in [
        '184 102',
        '211 108',
        '219 101',
        '212 89',
        '188 88',
        '178 109',
        '206 130',
        '158 127',
        '286 117',
        '297 121',
        '35 110',
      ]"
      :key="pos"
      href="#hike-pebble"
      :transform="'translate(' + pos + ')'"
    />
    <slot />
    <g transform="translate(184 119) rotate(-17)">
      <path fill="#71472f" d="M0 0h25v13H0Z" />
      <path
        v-for="n in 6"
        :key="n"
        :transform="'translate(' + (n * 4 - 3) + ' 1)'"
        fill="#eba45a"
        d="M0 0h3v10H0Z"
      />
      <path fill="#643c2d" d="M-2-6h2v5h25v-5h2v9H-2Zm0 13h2v4h25V7h2v7H-2Z" />
      <path fill="#efb16a" d="M-2-2h29v2H-2Zm0 12h29v2H-2Z" />
    </g>
    <use
      v-for="([x, y, s], i) in pines"
      :key="i"
      href="#hike-fir"
      :transform="'translate(' + x + ' ' + y + ') scale(' + s + ')'"
    />
    <path fill="#543932" d="M296 17h2v25h-2Zm-2 23h6v3h-6Z" />
    <g class="flag">
      <path fill="#922e38" d="M298 18h5v1h11v2h-3v2h-3v2h3v2h2v2h-10v-1h-5Z" />
      <path fill="#ff5643" d="M298 18h5v1h9v2h-3v2h-2v2h3v2h-6v-1h-6Z" />
      <path fill="#fff8d5" d="M301 20h2v2h2v2h-4Z" />
    </g>
  </svg>
</template>
<style scoped>
svg {
  display: block;
  width: 100%;
  --high: #73bfeb;
  --low: #9bd9f3;
  --mist: #d1f1ef;
  --sun: #ffda4c;
}
.dawn {
  --high: #ff9883;
  --low: #ffbf87;
  --mist: #ffe3a2;
  --sun: #ff9c31;
}
.sun {
  transform: translateY(12px);
  transition: transform 1.4s;
}
.dawn .sun {
  transform: none;
}
.clouds {
  animation: drift 18s linear infinite alternate;
}
.birds {
  animation: fly 7s steps(14) infinite alternate;
}
.water {
  animation: flow 0.75s steps(2) infinite alternate;
}
.flag {
  transform-origin: 298px 22px;
  animation: wave 1.2s steps(3) infinite alternate;
}
@keyframes drift {
  to {
    transform: translateX(-22px);
  }
}
@keyframes fly {
  to {
    transform: translate(19px, -6px);
  }
}
@keyframes flow {
  to {
    transform: translateY(2px);
  }
}
@keyframes wave {
  to {
    transform: skewY(8deg) scaleX(0.85);
  }
}
</style>
