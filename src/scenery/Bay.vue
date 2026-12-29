<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ moving: boolean }>()
const key = useId()
const paint = (name: string) => 'url(#' + key + name + ')'
const href = (name: string) => '#' + key + name

// Batch the tiny marks by colour into paths. A fixed seed keeps the preview
// and the full desktop identical, with no work to do between frames.
let seed = 1933
const rnd = (n: number) => {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
const marks = (count: number, point: (i: number) => number[]) =>
  Array.from({ length: count }, (_, i) => {
    const [x, y, w = 1, h = 1] = point(i)
    return (
      'M' +
      Math.round(x) +
      ' ' +
      Math.round(y) +
      'h' +
      w +
      'v' +
      h +
      'h-' +
      w +
      'Z'
    )
  }).join('')
const stars = [170, 115, 75].map((n) => marks(n, () => [rnd(512), rnd(144)]))
const belt = marks(220, () => {
  const y = rnd(132)
  return [Math.floor(y * 1.7) + rnd(50) + rnd(50) - 50, y]
})
const ridge = (base: number, slope: number, rough: number) => {
  let d = 'M0 188',
    h = 0
  for (let x = 0; x < 512; x += 3) {
    h = 0.76 * h + rnd(5) - 2
    const y =
      base -
      Math.max(0, Math.abs(228 - x) - 18) * slope +
      rough * (Math.sin(x * 0.066) + 0.3 * Math.sin(x * 0.175) + h * 0.28)
    d += 'V' + Math.round(y) + 'h3'
  }
  return d + 'V188Z'
}
const hills = [ridge(178, 0.26, 6), ridge(184, 0.22, 4), ridge(189, 0.16, 4)]
const moon = marks(43, (i) => {
  const radius = Math.round(Math.sqrt(21.4 ** 2 - (i - 21) ** 2))
  return [232 - radius, 98 + i, radius * 2]
})
const ripples = [104, 115, 94].map((n) =>
  marks(n, () => [rnd(512), 183 + rnd(105), rnd(18) + 2]),
)
const pathOfLight = [1, 2, 3].map((n) =>
  marks(85, () => {
    const depth = rnd(101),
      spread = ((13 + depth * 0.46) * n) / 3
    const w = rnd(10) + 2
    return [232 + (rnd(200) / 100 - 1) * spread - w / 2, 182 + depth, w]
  }),
)
const glows = [
  [78, 196],
  [105, 196],
  [125, 196],
  [152, 196],
  [179, 196],
  [284, 196],
  [311, 196],
  [339, 196],
  [362, 196],
  [397, 196],
  [415, 196],
  [457, 196],
  [211, 230],
]
const lamps = glows
  .map(([x, y]) =>
    marks(21, () => {
      const d = rnd(y === 230 ? 32 : 44)
      return [x + rnd(3 + d * 0.25) - 3 - d * 0.12, y + d, rnd(4) + 1]
    }),
  )
  .join('')
const houses = Array.from({ length: 54 }, (_, n) => {
  const row = Math.floor(n / 18)
  const x =
    n % 18 < 8
      ? 35 + (n % 18) * 19 + row * 6
      : 325 + ((n % 18) - 8) * 20 + row * 5
  const y =
    191 -
    (Math.floor(Math.max(0, Math.abs(x - 244) - 55) * 0.12 + rnd(8)) *
      (2 - row)) /
      2
  return {
    x: x + rnd(5),
    y: Math.round(y) - (2 - row) * 5,
    tone: ['#29375d', '#455381', '#374569', '#473f67'][rnd(4)],
    direction: rnd(2) ? 1 : -1,
    scale: 0.58 + rnd(6) * 0.08,
  }
})
const lights = marks(165, () => {
  const x = rnd(2) ? rnd(158) + 32 : rnd(193) + 319
  return [
    x,
    187 - rnd(9) - (Math.max(0, Math.abs(x - 241) - 65) * rnd(20)) / 100,
    rnd(2) + 1,
  ]
})
</script>
<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    viewBox="0 0 512 288"
    preserveAspectRatio="xMidYMid slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
    :class="{ moving }"
  >
    <defs>
      <linearGradient :id="key + 'sky'" x2="0" y2="1">
        <stop stop-color="#0b112b" />
        <stop offset=".36" stop-color="#182854" />
        <stop offset=".7" stop-color="#385785" />
        <stop offset=".91" stop-color="#8f91b6" />
        <stop offset="1" stop-color="#edb496" />
      </linearGradient>
      <linearGradient :id="key + 'sea'" x2="0" y2="1">
        <stop stop-color="#527fab" />
        <stop offset=".18" stop-color="#28537c" />
        <stop offset=".62" stop-color="#192f56" />
        <stop offset="1" stop-color="#0b1736" />
      </linearGradient>
      <linearGradient :id="key + 'ray'">
        <stop stop-color="#fff5c3" stop-opacity=".4" />
        <stop offset="1" stop-color="#ffce87" stop-opacity="0" />
      </linearGradient>
      <linearGradient :id="key + 'tail'">
        <stop stop-color="#fffdea" />
        <stop offset="1" stop-color="#95edff" stop-opacity="0" />
      </linearGradient>
      <linearGradient :id="key + 'shade'">
        <stop stop-color="#070f29" stop-opacity=".78" />
        <stop offset=".29" stop-color="#081127" stop-opacity=".05" />
        <stop offset=".55" stop-color="#0b1329" stop-opacity="0" />
        <stop offset="1" stop-color="#0a1129" stop-opacity=".28" />
      </linearGradient>
      <radialGradient :id="key + 'halo'">
        <stop stop-color="#ffffd9" stop-opacity=".85" />
        <stop offset=".43" stop-color="#89d6ff" stop-opacity=".26" />
        <stop offset="1" stop-color="#749ff8" stop-opacity="0" />
      </radialGradient>
      <radialGradient :id="key + 'gold'">
        <stop stop-color="#fff7c0" />
        <stop offset=".23" stop-color="#ffca78" stop-opacity=".64" />
        <stop offset="1" stop-color="#ff8448" stop-opacity="0" />
      </radialGradient>
      <g :id="key + 'spark'">
        <path d="M-2 0h5v1h-5ZM0-2h1v5H0Z" fill="#9adfff" />
        <path d="M-1 0h3v1h-3ZM0-1h1v3H0Z" fill="#fffde7" />
      </g>
      <g :id="key + 'meteor'">
        <path
          d="M0 0h5v-2h5v-2h5v-2h5v-2h5v-2h5v-2h5v-2h5v-2h5v1H40v2h-5v2h-5v2h-5v2h-5v2h-5v2h-5v2H5v2H0Z"
          :fill="paint('tail')"
        />
        <use :href="href('spark')" />
      </g>
      <g :id="key + 'house'">
        <path fill="#141d3a" d="M-11 0v-12h2v-2h2v-2h2v-2H8v2h2v3h2V0Z" />
        <path fill="currentColor" d="M-10 0v-11h2v-2h2v-2h2v2h2v2h3V0Z" />
        <path fill="#283056" d="M1 0v-10h10V0Z" />
        <path fill="#75536b" d="M-5-17H7v2h2v2h1v2H1v-2h-2v-2h-4Z" />
        <path fill="#b7817e" d="M-8-15h2v-3H7v1H-5v2h-2v2h-1Z" />
        <path
          fill="#ffa260"
          d="M-8-9h3v4h-3Zm5 0h2v4h-2Zm6 1h2v3H3Zm4 0h2v3H7Z"
        />
        <path fill="#ffe1a0" d="M-8-9h2v3h-2Zm5 0h2v2h-2Zm10 1h2v2H7Z" />
      </g>
      <g :id="key + 'tree'">
        <path d="M-2 0v-7h-5v-4h2v-8h2v-7h2v-6h2v8h2v7h2v6h2v5H2V0Z" />
      </g>
      <g :id="key + 'spire'">
        <path
          fill="#161c39"
          d="M-8 0v-30h-2v-3h3v-4h2v-6h2v-6h2v-7h2v7h2v6h2v6h2v4h3v3H8V0Z"
        />
        <path fill="#414b75" d="M-6-30H6v30H-6Z" />
        <path fill="#7b789a" d="M4-30h2v30H4ZM0-49h2v7h2v6h3v3H2v-5H0Z" />
        <path
          fill="#ffca86"
          d="M-2-26h4v2h2v4H2v2h-4v-2h-2v-4h2ZM-4-14h2v7h-2Zm5 0h2v7H1Z"
        />
        <path fill="#514262" d="M-1-25h1v3h3v1h-4Z" />
      </g>
      <g :id="key + 'post'">
        <path fill="#10152e" d="M-5 0v-25h10V0Z" />
        <path fill="#514969" d="M-5-24h2v23h-2Zm4 3h1v14h-1Z" />
        <path fill="#a19099" d="M-5-26H5v2H-5Z" />
        <path fill="#78617b" d="M-6-21H6v4H-6Z" />
      </g>
    </defs>
    <path :fill="paint('sky')" d="M0 0h512v186H0Z" />
    <path fill="#d7dafe" opacity=".23" :d="belt" />
    <path fill="#b8d5fa" opacity=".46" :d="stars[0]" />
    <path fill="#b5ecff" opacity=".77" :d="stars[1]" />
    <path fill="#fff5ca" class="twinkle" :d="stars[2]" />
    <g class="sparkle">
      <use
        v-for="(p, j) in [
          [82, 38],
          [113, 88],
          [172, 60],
          [139, 27],
          [194, 106],
          [219, 28],
          [309, 68],
          [351, 95],
          [391, 40],
          [452, 86],
          [482, 21],
        ]"
        :key="j"
        :x="p[0]"
        :y="p[1]"
        :href="href('spark')"
      />
    </g>
    <use class="meteor" :href="href('meteor')" x="308" y="24" />
    <use class="meteor late" :href="href('meteor')" x="180" y="32" />
    <!-- Silver edges of the high clouds -->
    <path
      fill="#344776"
      d="M0 70h58v6h12v-4h30v6h20v7h23v4h18v2H86v3H0Zm310 12h26v-5h36v-7h15v-4h28v6h24v-9h21v-9h52v35H342v-3h-32Z"
    />
    <path
      fill="#6573a1"
      d="M92 93h52v2H92Zm41 6h32v1h-32Zm172-13h34v2h-34Zm42 5h67v3h-67Zm-6 7h30v1h-30Z"
    />
    <g transform="translate(0 16)">
      <circle cx="232" cy="119" r="79" :fill="paint('halo')" />
      <circle cx="232" cy="119" r="30" fill="#ccf8ff" opacity=".1" />
      <circle cx="232" cy="119" r="24" fill="#fffdd0" opacity=".22" />
      <path :d="moon" fill="#fffddd" />
      <path
        fill="#d8e6e1"
        d="M220 103h6v3h-3v4h-6v-3h3Zm-5 11h5v4h4v5h-3v3h-5v-4h-2v-6h1Zm10 15h5v3h7v4h-9v-2h-4v-3h1Zm16-22h3v4h-3Zm-9 12h2v2h-2Z"
      />
      <path
        fill="#d7e6ff"
        opacity=".45"
        d="M144 131h32v-2h18v2h26v2h-76Zm41 6h24v1h-24Zm57-12h26v1h-26Z"
      />
    </g>
    <path
      v-for="(d, j) in hills"
      :key="j"
      :d="d"
      :fill="['#555e8b', '#354978', '#233358'][j]"
    />
    <path :fill="paint('sea')" d="M0 182h512v106H0Z" />
    <path
      v-for="(d, j) in ripples"
      :key="j"
      :d="d"
      :fill="['#081a35', '#6c93b1', '#528cba'][j]"
      opacity=".35"
    />
    <path
      v-for="(d, j) in pathOfLight"
      :key="j"
      :class="j === 1 ? 'water' : ''"
      :d="d"
      :fill="['#fffbd9', '#b0e4fa', '#7fb9db'][j]"
      :opacity="[0.84, 0.64, 0.43][j]"
    />
    <path
      fill="#101e41"
      d="M0 160h61v7h33v7h31v5h37v6h30v4h10v5H0Zm245 31h9v-4h6v-6h6v-5h19v-5h23v10h19v-4h37v-5h38v-4h30v-7h80v34H245Z"
    />
    <use :href="href('spire')" transform="translate(127 179) scale(.8)" />
    <use
      v-for="(h, j) in houses"
      :key="j"
      :href="href('house')"
      :color="h.tone"
      :transform="
        'translate(' +
        h.x +
        ' ' +
        h.y +
        ') scale(' +
        h.direction * 0.84 +
        ' ' +
        h.scale +
        ')'
      "
    />
    <use
      v-for="(p, j) in [
        [74, 191],
        [118, 182],
        [140, 184],
        [155, 190],
        [321, 188],
        [384, 178],
        [406, 190],
      ]"
      :key="j"
      :href="href('tree')"
      :transform="
        'translate(' + p.join(' ') + ') scale(' + (j % 2 ? 0.6 : 0.8) + ')'
      "
      fill="#141d3a"
    />
    <path fill="#ffbf7b" :d="lights" />
    <path
      fill="#12172f"
      d="M0 189h194v3h11v4H0Zm245 1h16v-7h20v-6h18v5h22v8h32v-2h61v-3h98v12H245Z"
    />
    <path
      fill="#6c627e"
      d="M0 189h190v1H0Zm250 1h6v-3h6v-5h24v2h-18v4h-8v4h-10Zm70 1h96v1h-96Z"
    />
    <g
      v-for="(p, j) in glows.slice(0, -1)"
      :key="j"
      :transform="'translate(' + p[0] + ' 190)'"
    >
      <path fill="#172043" d="M-1-8h2v10h-2Z" />
      <circle cy="-7" r="7" :fill="paint('gold')" />
      <path fill="#fff0b0" d="M-1-8h2v2h-2Z" />
    </g>
    <path class="water" :d="lamps" fill="#ffb670" opacity=".75" />
    <!-- Lighthouse, gallery and keeper's cottage -->
    <g transform="translate(284 124)">
      <path class="beam" d="M0-3 116-38V23L0 3Z" :fill="paint('ray')" />
      <path
        fill="#181c3b"
        d="M-12 57V39h2V20h2V10h-4V6h4V-5h-2v-2h3v-3h4v-2h2v-6h2v6h3v2h4v3h2v2H8V6h4v4H9v12h1v17h2v18Z"
      />
      <path fill="#ac5862" d="M-7-7v-2h4v-2h6v2h3v2Z" />
      <path fill="#f3a277" d="M-7-7v-2h4v-2h2v2h-2v2Z" />
      <path fill="#ffbc66" d="M-6-4H6v9H-6Z" />
      <path fill="#fcf5c2" d="M-3-4h6v9h-6Z" />
      <path fill="#69789a" d="M-7 11H7v12h2v16h1v16h-20V39h1V23h2Z" />
      <path fill="#dce0db" d="M-7 11H1v42h-11V39h1V23h2Z" />
      <path fill="#91445c" d="M-9 24H9v9H-9Zm-1 20h20v10h-20Z" />
      <path fill="#db6660" d="M-9 24H1v9H-9Zm-1 20H1v10h-11Z" />
      <path fill="#2a2a46" d="M-4 14h3v6h-3Zm0 21h3v6h-3ZM2 46h4v10H2Z" />
      <path fill="#ffaa65" d="M-4 15h2v3h-2Zm0 21h2v3h-2Z" />
      <path fill="#283047" d="M-12 2h24v1h-24Zm0 0h1v6h-1Zm23 0h1v6h-1Z" />
      <circle class="beacon" r="21" :fill="paint('gold')" />
      <use
        :href="href('house')"
        color="#737597"
        transform="translate(21 59) scale(1.16 1.18)"
      />
    </g>
    <!-- A fishing boat is anchored in the pool of moonlight -->
    <g transform="translate(6 0)">
      <g class="boat">
        <path
          fill="#0c1631"
          d="M190 219h8v-7h7v-17h1v17h5v7h12v3h-3v4h-4v2h-20v-3h-3v-3h-3Z"
        />
        <path
          fill="#94a7ba"
          d="M196 211h17v1h-17Zm4 2h10v6h-10Zm-9 7h31v1h-31Z"
        />
        <path fill="#f5a456" d="M201 214h3v4h-3Zm5 0h3v4h-3Z" />
        <path fill="#d86757" d="M206 195h6v2h-2v1h-4Zm-11 28h23v2h-23Z" />
        <circle cx="205" cy="215" r="9" :fill="paint('gold')" />
        <path fill="#82abc7" d="M185 227h9v1h-9Zm31 0h11v1h-11Z" />
      </g>
    </g>
    <path
      fill="#10182d"
      d="M0 213h31v7h26v9h19v9h18v8h14v8h22v9h19v7h31v6h20v12H0Z"
    />
    <path
      fill="#374468"
      d="M31 220h26v4H44v-2H31Zm46 18h17v6h-5v-3H77Zm33 16h19v4h-13v-2h-6Zm41 16h27v4h-18v-2h-9Z"
    />
    <use
      v-for="(xy, j) in [
        [9, 218],
        [28, 227],
        [65, 237],
        [85, 248],
        [134, 274],
        [142, 278],
        [419, 194],
        [456, 193],
        [480, 191],
        [491, 195],
      ]"
      :key="j"
      :href="href('tree')"
      :transform="
        'translate(' + xy.join(' ') + ') scale(' + (1 + (j % 4) * 0.27) + ')'
      "
      fill="#10182f"
    />
    <path fill="#303352" d="M325 249h187v39H364v-6h-11v-7h-9v-7h-9v-8h-10Z" />
    <path
      fill="#675675"
      d="M323 248h189v3H323Zm12 10h177v2H335Zm14 11h163v2H349Zm13 12h150v2H362Z"
    />
    <path
      fill="#191c37"
      d="M336 255h28v1h-28Zm41-3h51v1h-51Zm-15 0h2v5h-2Zm62 9h2v8h-2Zm-46 5h35v1h-35Zm69 7h65v1h-65Zm-17 3h7v1h-7Zm-36-14h10v1h-10Zm-13 18h5v1h-5Zm14-8h2v8h-2Z"
    />
    <path
      fill="#11152d"
      d="M326 250h6v7h8v9h11v8h10v6h10v8h-14v-6h-10v-6h-10v-7h-8v-7h-4Z"
    />
    <path
      fill="none"
      stroke="#18162d"
      stroke-width="2"
      d="M351 235q28 25 61-3q32 29 69 1l31 10"
    />
    <use
      v-for="(x, j) in [351, 412, 481]"
      :key="j"
      :href="href('post')"
      :x="x"
      y="253"
    />
    <!-- A pair of ears watching for the last boat -->
    <g transform="translate(372 259)">
      <path
        fill="#10132a"
        d="M0 0v-5h2v-9h-3v-4h-2v-11h2v2h2v2h6v-2h2v-2h2v12H9v3h2v3h3v4h2v6h5v2h10v-4h4v6h-3v2H21V4h-5V2H0Z"
      />
      <path
        fill="#8397b3"
        d="M0-1v-5h2v-8h2v9H2v4Zm-1-15v-3h-2v-10h2v5h2v2h-2v3h2v3Zm2-9h5v1H1Z"
      />
      <path fill="#a95557" d="M1-15h9v2H1Z" />
      <path fill="#ffdc91" d="M1-14h2v2H1Z" />
    </g>
    <path :fill="paint('shade')" d="M0 0h512v288H0Z" />
  </svg>
</template>
<style scoped>
svg {
  display: block;
  pointer-events: none;
}
.meteor {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .moving .meteor {
    animation: shoot 19s steps(58) -17s infinite;
  }
  .moving .meteor.late {
    animation-delay: -8s;
  }
  .moving .twinkle {
    animation: pulse 5s steps(6) infinite alternate;
  }
  .moving .sparkle {
    animation: pulse 4s steps(6) -3s infinite alternate;
  }
  .moving .boat {
    animation: bob 4s steps(3) infinite alternate;
  }
  .moving .water {
    animation: drift 5s steps(6) infinite alternate;
  }
  .moving .beam,
  .moving .beacon {
    animation: pulse 6s steps(10) infinite alternate;
  }
}
@keyframes shoot {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }
  1%,
  3% {
    opacity: 0.9;
  }
  6%,
  100% {
    opacity: 0;
    transform: translate(-130px, 52px);
  }
}
@keyframes pulse {
  to {
    opacity: 0.38;
  }
}
@keyframes drift {
  to {
    transform: translateX(4px);
    opacity: 0.34;
  }
}
@keyframes bob {
  to {
    transform: translate(1px, -2px);
  }
}
</style>
