<script setup lang="ts">
import { computed, watchEffect, ref } from 'vue'
import { weather } from './weather'
import Buddy from './Buddy.vue'
import FishArt from './FishArt.vue'
const props = defineProps<{
  spot: number
  casting: boolean
  bite: boolean
  landed: number
}>()
const positions = [
  [151, 121],
  [265, 110],
  [205, 89],
]
const target = computed(() => positions[props.spot])
const canvas = ref<HTMLCanvasElement>()

// Paint the background at native pixel resolution on each weather change. The line, water
// glints and float above it can move independently without repainting the lake.
watchEffect(() => {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  let seed = 127
  const rand = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx!.fillStyle = color
    ctx!.fillRect(x, y, w, h)
  }
  function gradient(y: number, h: number, from: string, to: string) {
    const fill = ctx!.createLinearGradient(0, y, 0, y + h)
    fill.addColorStop(0, from)
    fill.addColorStop(1, to)
    ctx!.fillStyle = fill
    ctx!.fillRect(0, y, 336, h)
  }
  const night = weather.value === 'night'
  const dusk = weather.value === 'dusk'
  const rainy = weather.value === 'rain' || weather.value === 'snow'
  gradient(
    0,
    66,
    night ? '#191643' : dusk ? '#b95783' : rainy ? '#718da4' : '#4ab6fb',
    night ? '#6176c3' : dusk ? '#ffe283' : '#e5fbff',
  )
  if (night)
    for (let j = 0; j < 65; j++)
      rect('#fff8d8', (j * 71) % 336, (j * j * 23) % 39, 1, 1)
  if (!rainy)
    for (let dy = -11; dy <= 11; dy++) {
      const r = Math.round(Math.sqrt(121 - dy * dy))
      rect('#fffacc', 112 - r, 21 + dy, 2 * r + 1, 1)
      if (r > 5 && !night) rect('#ffe154', 114 - r, 21 + dy, 2 * r - 3, 1)
    }
  for (const [x, y, w] of [
    [-8, 20, 75],
    [66, 28, 40],
    [136, 15, 51],
    [231, 31, 56],
    [279, 8, 59],
  ]) {
    const cloud = night
      ? '#595185'
      : dusk
        ? '#ffbf95'
        : rainy
          ? '#c5d6e5'
          : '#fffef3'
    rect(night ? '#414478' : dusk ? '#fa9765' : '#d3f0ff', x, y + 10, w, 3)
    for (let i = 0; i < 15; i++) {
      const left = rand(w - 7)
      const h = 2 + rand(10) * Math.sin((Math.PI * left) / w)
      rect(cloud, x + left, y + 11 - Math.ceil(h), 7 + rand(8), Math.ceil(h))
    }
    rect(cloud, x, y + 9, w, 2)
  }

  function ridge(
    points: number[][],
    face: string,
    shadow: string,
    snow = false,
  ) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i]
      for (let x = a; x < c; x++) {
        const y = Math.round(b + ((x - a) * (d - b)) / (c - a)) + rand(2)
        const light = b > d
        rect(light ? face : shadow, x, y, 1, 66 - y)
        const flank = light ? (x - a) / (c - a) : (c - x) / (c - a)
        rect(
          light ? shadow : face,
          x,
          y + Math.round(flank * 15) + rand(2),
          1,
          rand(6),
        )
        if (snow && y < 36)
          rect(light ? '#fffef9' : '#c3dfff', x, y, 1, 36 - y + rand(5))
      }
    }
  }
  ridge(
    [
      [0, 46],
      [42, 32],
      [56, 38],
      [81, 20],
      [99, 35],
      [114, 30],
      [139, 47],
      [162, 32],
      [171, 36],
      [201, 15],
      [230, 39],
      [250, 31],
      [272, 43],
      [308, 21],
      [336, 45],
    ],
    '#85b8e4',
    '#669ad4',
    true,
  )
  ridge(
    [
      [0, 35],
      [24, 42],
      [40, 36],
      [62, 50],
      [97, 42],
      [135, 55],
      [169, 47],
      [192, 53],
      [228, 34],
      [255, 47],
      [300, 32],
      [336, 36],
    ],
    '#5bafd0',
    '#4c94bc',
  )
  ridge(
    [
      [0, 30],
      [25, 37],
      [57, 53],
      [81, 48],
      [119, 59],
      [159, 58],
      [184, 60],
      [209, 49],
      [241, 55],
      [296, 34],
      [336, 26],
    ],
    '#48a7a4',
    '#3e8fa6',
  )
  function pine(x: number, y: number, h: number, dark: string, light: string) {
    for (let i = 0; i < h; i++) {
      const r = Math.floor(i * 0.13 + ((i * 3) % h) / 6)
      rect(dark, x - r, y - h + i, 2 * r + 1, 1)
      rect(light, x - r, y - h + i, r, 1)
    }
  }
  for (let x = 0; x < 336; x += 2) {
    const size = Math.floor(Math.pow(Math.abs(x - 159) / 160, 2) * 12)
    pine(x, 66, 2 + size + rand(6), '#217586', '#368e89')
  }
  rect('#c2f5ef', 0, 66, 336, 1)
  gradient(
    67,
    77,
    night ? '#6385cf' : dusk ? '#ffb78d' : '#61d5e0',
    night ? '#193479' : dusk ? '#805c93' : '#078dbb',
  )
  // Reflections fall apart as they reach the near water.
  for (let y = 0; y < 35; y++) {
    ctx.globalAlpha = (35 - y) / 55
    ctx.drawImage(ctx.canvas, 0, 65 - y, 336, 1, rand(7) - 3, 67 + y, 336, 1)
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 355; i++) {
    rect(
      (night
        ? ['#7596df', '#374b91', '#9ab0f1', '#554894']
        : dusk
          ? ['#ffba9a', '#db9297', '#ee9c9b', '#ac7b9b']
          : ['#9be5ee', '#3faacf', '#a2f8f2', '#277fb9'])[rand(4)],
      rand(336),
      67 + rand(77),
      1 + rand(9),
      1,
    )
  }
  for (let i = 0; i < 58; i++)
    rect('#ffffd9', 100 + rand(25), 68 + rand(44), 1 + rand(7), 1)

  // Near shore and its darker reflections.
  for (const right of [false, true]) {
    const size = right ? 91 : 72
    for (let i = 0; i < size; i++) {
      const x = right ? 335 - i : i
      const y = right ? 68 : 74
      const h = 3 + Math.floor((size - i) * 0.21) + rand(2)
      if (i % 3 === 0) pine(x, y, h + rand(9), '#235f60', '#318369')
      rect('#77bd52', x, y - 2 - rand(3), 1, 5)
      rect('#b0d34f', x, y - 2, 1, 2)
      rect('#375563', x, y, 1, 2)
      rect('#238497', x, y + 2, 1, rand(6))
    }
  }
  for (const [x, y, h] of [
    [3, 93, 76],
    [19, 88, 54],
    [27, 94, 34],
    [40, 90, 55],
    [309, 79, 31],
    [327, 83, 60],
    [335, 77, 73],
  ]) {
    rect('#5b4836', x - 1, y - 6, 3, 7)
    pine(x, y - 5, h - 5, '#184f51', '#287857')
  }
  // Sunlit leaves, lily pads and cattails.
  for (const [x, y] of [
    [246, 119],
    [276, 121],
    [286, 108],
    [299, 117],
    [233, 125],
    [310, 96],
    [210, 138],
    [130, 135],
    [119, 130],
  ]) {
    rect('#176c72', x - 7, y + 1, 15, 3)
    rect('#52b650', x - 7, y - 1, 15, 3)
    rect('#a6de50', x - 5, y - 2, 11, 2)
    if (x % 2 === 0) {
      rect('#ef77a6', x - 3, y - 4, 6, 3)
      rect('#fff1ef', x - 1, y - 6, 3, 4)
      rect('#ffce4d', x, y - 3, 2, 2)
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = 268 + rand(68),
      y = 144 - Math.floor((x - 268) * 0.45) + rand(10)
    const h = rand(18) + 2
    rect('#1a6953', x - 1, y - h, 3, h + 12)
    rect(i % 3 ? '#5ea841' : '#b8de48', x, y - h, 1, h - 2)
    if (i % 8 === 0) rect('#96482c', x - 1, y - h - 8, 3, 9)
  }
  if (night || dusk || rainy) {
    ctx.fillStyle = night ? '#0c114986' : dusk ? '#ed5c4c28' : '#344e8340'
    ctx.fillRect(0, 0, 336, 144)
    if (night) {
      for (let dy = -9; dy <= 9; dy++) {
        const r = Math.round(Math.sqrt(81 - dy * dy))
        rect('#fff4bb', 112 - r, 21 + dy, 2 * r + 1, 1)
      }
    }
  }
})
</script>
<template>
  <div class="lakeside" :class="weather" aria-hidden="true">
    <canvas ref="canvas" width="336" height="144"></canvas>
    <svg viewBox="0 0 336 144" shape-rendering="crispEdges">
      <path
        v-for="spot in ['124 20', '135 25', '143 17']"
        :key="spot"
        :transform="'translate(' + spot + ')'"
        fill="#2f5976"
        d="M0 0h3v1h2v1h1V1h2V0h3v1H8v1H7v1H4V2H3V1H0Z"
      />
      <g
        v-for="pos in ['25 82', '54 86', '314 94', '337 93']"
        :key="pos"
        :transform="'translate(' + pos + ')'"
      >
        <path
          fill="#18543e"
          d="M-25 12v-9h3v-6h5v-6h8v3h3v-8h8v-4h8v8h8v4h5v6h6v12Z"
        />
        <path
          fill="#498d39"
          d="M-24 3h6v-8h7v4h6v-9h10v-4h4v6h8v6h4v7H11v-4h-7v6H-6V3h-5V1h-3v5h-10Z"
        />
        <path
          fill="#98cb3d"
          d="M-15-5h5v3h-5ZM-6-12h6v-3h9v4H2v4h-8ZM9-7h9v3H9Z"
        />
      </g>
      <g class="glints" fill="#ffffec">
        <path
          v-for="pt in [
            '88 79',
            '110 90',
            '118 72',
            '141 87',
            '178 109',
            '153 132',
            '202 75',
            '218 113',
            '244 91',
            '99 130',
            '259 80',
            '183 124',
          ]"
          :key="pt"
          :transform="'translate(' + pt + ')'"
          d="M-4 0h3v-2h1v2h5v1H0v2h-1V1h-3Z"
        />
      </g>
      <g
        v-for="(pt, i) in positions"
        :key="i"
        :transform="'translate(' + pt.join(' ') + ')'"
      >
        <path
          v-if="spot !== i || !bite"
          class="swimmer"
          :style="{ animationDelay: -1.7 * i + 's' }"
          fill="#145878"
          opacity=".58"
          d="M-10 4h3V2H1v1h3v1h2V2h2v6H6V6H3v1h-8V6h-5Z"
        />
      </g>

      <!-- Timber pier and painted pail. -->
      <path
        fill="#185172"
        opacity=".65"
        d="M0 112h114v5h-10v10H80v-5H36v14H0Z"
      />
      <path fill="#4a3435" d="M2 91h95l16 16v8h-7v9h-8v-9H54v9h-9v-9H0Z" />
      <path fill="#ad623d" d="M2 108h109v5H2Zm45 7h3v7h-3Zm53 0h3v7h-3Z" />
      <path
        v-for="n in 9"
        :key="n"
        :transform="'translate(' + (n - 1) * 11 + ' 0)'"
        fill="#f3b35d"
        d="M0 93h9l12 14H12Z"
      />
      <path fill="#ffda88" d="M5 93h92v1H5Zm8 13h94v1H13Z" />
      <path
        fill="#bd713d"
        d="M30 98h6v1h-6Zm19 5h7v1h-7Zm38-6h4v1h-4Zm10 4h3v1h-3Z"
      />
      <path fill="#602f26" d="M98 102V91h7v11Z" />
      <path fill="#b66136" d="M99 100v-8h4v8Z" />
      <path fill="#ffcb73" d="M99 92h5v2h-5Z" />
      <path fill="#74432c" opacity=".5" d="M33 102h54v4H34Z" />
      <path fill="#2d4559" d="M32 92h15v4h-1v6h-2v2h-9v-2h-2v-6h-1Z" />
      <path fill="#4cacf3" d="M33 93h13v2H33Zm1 3h10v6h-9Z" />
      <path fill="#c6faff" d="M35 96h2v5h-2Z" />
      <!-- Bamboo rod, line and red float. -->
      <path
        stroke="#453341"
        d="M77 101Q124 50 151 53"
        stroke-width="2.6"
        fill="none"
      />
      <path
        stroke="#fabc59"
        d="M77 101Q124 50 151 53"
        stroke-width="1"
        fill="none"
      />
      <path fill="#46332a" d="M86 89h4v4h-4Zm12-11h3v3h-3Zm19-15h3v3h-3Z" />
      <path
        v-if="!casting"
        stroke="#f5f4dd"
        fill="none"
        d="M151 53q3 10 1 19"
      />
      <g v-else>
        <path
          :d="'M151 53 Q' + target[0] + ' 59 ' + target.join(' ')"
          fill="none"
          stroke="#faffde"
          stroke-width=".8"
        />
        <g :transform="'translate(' + target.join(' ') + ')'">
          <ellipse class="ripple" fill="none" rx="14" ry="3" stroke="#e0ffff" />
          <path
            v-if="bite"
            fill="#ffffff"
            d="M-9-6h2v3h-2Zm13 2h3v4H4Zm5-5h2v3H9Zm-23 9h11v2h-11Zm16 1h13v2H2Z"
          />
          <g v-if="bite" class="alert">
            <path
              fill="#ff584b"
              stroke="#412f31"
              stroke-width="1.5"
              d="M-5-35H5v16H2v2h3v8H-5v-8h3v-2h-3Z"
            />
            <path fill="#fff5be" d="M-3-33h2v10h-2Zm0 18h2v2h-2Z" />
          </g>
        </g>
      </g>
      <g
        :transform="
          'translate(' + (casting ? target.join(' ') : '152 78') + ')'
        "
      >
        <g :class="casting ? (bite ? 'dip' : 'bob') : ''">
          <path stroke="#323954" fill="#ff5944" d="M-3-6h1v-2h4v2h1v6h-6Z" />
          <path fill="#fffde1" d="M-2-4h4v3h-4Z" />
        </g>
      </g>
      <g v-if="landed >= 0" :transform="'translate(' + target.join(' ') + ')'">
        <g class="leap">
          <path
            fill="#fff6a3"
            d="M-23-15h3v-4h2v4h3v2h-3v4h-2v-4h-3Zm39-20h4v-5h2v5h4v2h-4v4h-2v-4h-4Z"
          />
          <FishArt :index="landed" x="-26" y="-38" width="52" height="34" />
        </g>
      </g>
      <!-- Grassy bank in the foreground. -->
      <path
        fill="#205348"
        d="M0 75h7v13h9v11h12v8h13v6h9v5h14v8h6v8h10v10H0Z"
      />
      <path
        fill="#4b9c3e"
        d="M0 87h5v17h12v-7h3v10h9v-4h3v7h7v6h13v5h8v8h8v8h7v7H0Z"
      />
      <path
        fill="#92ce37"
        d="M0 97h3v15h8v-9h4v8h7v7h10v-6h4v8h10v5h5v-4h4v9h13v9h9v5H0Z"
      />
      <g
        v-for="pos in [
          '7 118',
          '26 125',
          '43 135',
          '60 130',
          '301 130',
          '311 122',
          '329 116',
        ]"
        :key="pos"
        :transform="'translate(' + pos + ')'"
      >
        <path fill="#22683c" d="M-5 2h3v2h2V0h1v5h1V3h4v2H3v2H1v1h-2V6h-4Z" />
        <path fill="#ffffeb" d="M-1-4h3v2h2v3H2v2h-3V1h-3v-3h3Z" />
        <path fill="#ffb632" d="M-1-2h3v3h-3Z" />
      </g>
    </svg>
    <Buddy class="pal" :class="{ happy: landed >= 0 }" :dx="2" :dy="1" />
  </div>
</template>
<style scoped>
.lakeside {
  position: relative;
  width: 100%;
}
canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
}
.lakeside > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lakeside .pal {
  position: absolute;
  left: 15%;
  bottom: 27%;
  width: 10%;
  filter: drop-shadow(0 1px 1px #34486270);
}
@container (max-width:520px) {
  .lakeside {
    width: 120%;
    margin-left: -10%;
  }
  .lakeside .pal {
    width: 12%;
    left: 14%;
  }
}
.night svg > g:nth-child(2) {
  filter: brightness(0.58);
}
.night .swimmer {
  fill: #cfdfff;
}
.glints {
  animation: glint 3s ease-in-out infinite;
}
.swimmer {
  animation: drift 6s ease-in-out infinite alternate;
}
.ripple {
  animation: wave 1.4s ease-out infinite;
}
.alert {
  animation: rise 0.45s ease-in-out infinite alternate;
}
.bob {
  animation: rise 1.6s ease-in-out infinite alternate;
}
.dip {
  transform: translateY(4px);
}
.leap {
  animation: leap 0.5s ease-out;
}
.happy {
  animation: cheer 0.4s ease-in-out 2;
}
@keyframes glint {
  50% {
    opacity: 0.12;
    transform: translateX(3px);
  }
}
@keyframes drift {
  from {
    transform: translateX(-11px);
  }
  to {
    transform: translateX(11px);
  }
}
@keyframes wave {
  from {
    transform: scale(0.3);
    opacity: 1;
  }
  to {
    transform: scale(1.35);
    opacity: 0;
  }
}
@keyframes rise {
  to {
    transform: translateY(-3px);
  }
}
@keyframes leap {
  from {
    transform: translateY(20px) scale(0.25);
  }
  60% {
    transform: translateY(-12px) rotate(12deg);
  }
}
@keyframes cheer {
  50% {
    transform: translateY(-14%);
  }
}
</style>
