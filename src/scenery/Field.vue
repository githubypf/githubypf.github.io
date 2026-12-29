<script setup lang="ts">
import { computed, useId } from 'vue'
import { skyAt } from './sky'
const props = defineProps<{ moving: boolean; progress?: number }>()

// Key colours at 06, 09, 12, 15 and 18 local time. Recalculate only when
// the parent advances the clock. The upper sky stays dark behind the digits.
const daylight = computed(() => {
  if (props.progress === undefined) return
  const { t: p, altitude, tint } = skyAt(props.progress)
  return {
    x: Math.round(211 + p * 90),
    y: Math.round(125 - 13 * altitude),
    low: 1 - altitude,
    glow: tint(0xff9f64, 0xffdf74, 0xfff8a7, 0xffcf61, 0xff8753),
    sun: tint(0xffef99, 0xfffbc3, 0xffffed, 0xfff699, 0xffd165),
    zenith: tint(0x302b69, 0x245493, 0x124b88, 0x354996, 0x2d1f58),
    blue: tint(0x905780, 0x307bb3, 0x147da5, 0x526ebe, 0x874577),
    haze: tint(0xffa578, 0x84d8e6, 0x60cdd6, 0xe5acc1, 0xf07267),
    horizon: tint(0xffdf9f, 0xffefd0, 0xfff7cb, 0xffdc92, 0xffb055),
    cloud: tint(0xffb095, 0xfffbec, 0xfffdec, 0xffe6c6, 0xff976f),
    shade: tint(0xb46783, 0x96cbea, 0xa0e3e1, 0xada7d9, 0x9c537d),
    ridge: tint(0x947099, 0x73a9c2, 0x5daab5, 0x9d8bbe, 0x89567f),
    snow: tint(0xffbc99, 0xfff5e1, 0xe4fff2, 0xffd7b1, 0xff9a78),
    hills: tint(0x695580, 0x517fb4, 0x398aaa, 0x6868a5, 0x644072),
    field: tint(0x613366, 0xfcc758, 0x219780, 0xe98444, 0x551d56),
  }
})
const id = useId()
const sails = [0, 90, 180, 270]
const visitors: [number, number, string, number][] = [
  [215, 207, '#ff912b', 12],
  [309, 243, '#88edff', 9],
  [418, 217, '#fff380', 14],
  [123, 230, '#ff8490', 10],
]
const trees = [
  [125, 191, 1],
  [142, 187, 0.7],
  [171, 188, 0.55],
  [179, 191, 0.8],
  [229, 189, 0.75],
  [237, 190, 0.63],
  [246, 191, 0.55],
  [337, 195, 0.93],
  [345, 193, 1.3],
  [358, 196, 1.5],
  [372, 198, 0.88],
  [389, 198, 1.15],
  [465, 200, 1.7],
  [482, 196, 1.44],
]
// Draw the tiny distant flowers, pine forest and meadow as batched pixel runs.
const ink = new Map<string, string[]>()
let seed = 42
function dice(n: number) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
function dab(color: string, x: number, y: number, w = 1, h = 1) {
  if (!ink.has(color)) ink.set(color, [])
  ink.get(color)!.push(`M${x} ${y}h${w}v${h}h-${w}Z`)
}
function layer() {
  const result = Array.from(ink, ([color, lines]) => ({
    color,
    d: lines.join(''),
  }))
  ink.clear()
  return result
}
function ridge(x: number) {
  return Math.round(
    147 +
      11 * Math.sin(x / 73 - 1) +
      6 * Math.sin(x / 24) +
      2 * Math.cos(x / 7),
  )
}
for (let x = 0; x < 512; x += 2) {
  const y = ridge(x) - dice(7)
  dab('#438a89', x, y, 2, 163 - y + 13)
  dab('#59a18a', x, y + 2, 1, dice(5) + 1)
  const near =
    160 + Math.round(9 * Math.sin(x / 78) + 4 * Math.cos(x / 11)) - dice(5)
  dab('#296d70', x, near, 2, 180 - near)
  if (dice(3) === 0) {
    dab('#296d70', x, near - 6, 1, 6)
    dab('#296d70', x - 1, near - 3, 3, 7)
    dab('#40866c', x - 1, near - 2, 1, 3)
  }
}
const forest = layer()

const hues = ['#fff5b1', '#ffbc24', '#ff6572', '#fffdfa', '#ff912e', '#aaa4fa']
for (let i = 0; i < 1650; i++) {
  const x = dice(512),
    y = 188 + dice(45)
  if (x > 245 && x < 332 && y < 202) continue
  const band = Math.floor((y + 6 * Math.sin(x / 77) + x * 0.018) / 6)
  dab(hues[(band + (dice(4) ? 0 : dice(6))) % 6], x, y, 1 + dice(3))
}
const dots = layer()

for (let n = 0; n < 2400; n++) {
  const x = dice(512),
    y = 229 + dice(69)
  const color = ['#14715c', '#268551', '#5dab3e', '#96cf43', '#dbe656'][dice(5)]
  dab(color, x, y, dice(4) + 1, 1 + dice(3))
  dab(color, x + 1, y - 2, 1, 3)
}
const blades = layer()
const petals = ['#fffce4', '#ffa622', '#fc495c', '#eeb9ff', '#fff567']
for (let n = 0; n < 300; n++) {
  const x = dice(512),
    y = 231 + dice(62)
  const s = y > 265 ? 2 : 1
  const color = petals[dice(petals.length)]
  dab('#11654f', x, y, s, 5 * s)
  dab('#d0e647', x + s, y + 3 * s, 2 * s, s)
  dab(color, x - s, y - 2 * s, 3 * s, 5 * s)
  dab(color, x - 2 * s, y - s, 5 * s, 3 * s)
  dab('#ffae23', x, y, s, s)
}
const flowers = layer()
</script>
<template>
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 512 288"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    class="field"
    :class="{ paused: !moving }"
    shape-rendering="crispEdges"
  >
    <defs>
      <template v-if="daylight">
        <linearGradient :id="id + 'dawn'" x2="0" y2="1">
          <stop :stop-color="daylight.zenith" />
          <stop offset=".39" :stop-color="daylight.blue" />
          <stop offset=".63" :stop-color="daylight.haze" />
          <stop offset=".78" :stop-color="daylight.horizon" />
          <stop offset="1" :stop-color="daylight.cloud" />
        </linearGradient>
        <radialGradient :id="id + 'clockShade'">
          <stop stop-color="#173669" stop-opacity=".34" />
          <stop offset=".62" stop-color="#173669" stop-opacity=".32" />
          <stop offset="1" stop-color="#173669" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="id + 'halo'">
          <stop :stop-color="daylight.glow" stop-opacity=".85" />
          <stop offset=".28" :stop-color="daylight.glow" stop-opacity=".52" />
          <stop offset="1" :stop-color="daylight.glow" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id + 'shadow'" x2="0" y2="1">
          <stop stop-color="#ffac55" stop-opacity="0" />
          <stop
            offset=".26"
            :stop-color="daylight.field"
            :stop-opacity="0.13 + daylight.low * 0.22"
          />
          <stop
            offset="1"
            :stop-color="daylight.field"
            :stop-opacity="0.08 + daylight.low * 0.46"
          />
        </linearGradient>
        <path
          :id="id + 'disc'"
          d="M-5-14h10v1h3v2h3v3h2v3h1v10h-1v3h-2v3H8v2H5v1H-5v-1h-3v-2h-3V8h-2V5h-1V-5h1v-3h2v-3h3v-2h3Z"
        />
      </template>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop stop-color="#1560b1" />
        <stop offset=".48" stop-color="#308dda" />
        <stop offset=".81" stop-color="#76d6f7" />
        <stop offset="1" stop-color="#d8fbf2" />
      </linearGradient>
      <linearGradient :id="id + 'grass'" x2="0" y2="1">
        <stop stop-color="#b5dd47" />
        <stop offset=".5" stop-color="#72bd32" />
        <stop offset="1" stop-color="#1d7f51" />
      </linearGradient>
      <linearGradient :id="id + 'edge'">
        <stop stop-color="#123367" stop-opacity=".4" />
        <stop offset=".25" stop-color="#123367" stop-opacity="0" />
        <stop offset=".83" stop-color="#123367" stop-opacity="0" />
        <stop offset="1" stop-color="#123367" stop-opacity=".18" />
      </linearGradient>
      <g :id="id + 'cloud'">
        <path
          :fill="daylight?.shade ?? '#d0edff'"
          d="M0 40h8v-4h14v-5h7v-7h4v-3h10v-5h5v-6h6V7h5V3h8V0h13v3h6v4h4v5h5v9h5v-3h8v-2h10v3h5v5h4v6h6v-2h12v4h4v3h9v4h7v4H0Z"
        />
        <path
          :fill="daylight?.cloud ?? '#fffeed'"
          d="M8 36h14v-5h7v-7h4v-3h10v-5h5v-6h6V7h5V3h8V0h13v3h6v4h4v5h5v9h5v-3h8v-2h10v3h5v5h4v6h-4v-3h-5v-4h-9v2h-5v6h-4v3h-9v-4h-8v2h-8v-4h-6v-3h-8v3h-7v4h-9v-3h-6v2h-6v5Z"
        />
        <path
          :fill="daylight?.snow ?? '#ecfaff'"
          d="M48 22h7v-5h5v-3h8v3h-4v3h-5v4H48Zm25-2h6v2h5v6h-5v-3h-6Zm51 13h8v-4h12v4h5v2h-25Z"
        />
        <path
          :fill="daylight?.ridge ?? '#a5d9fa'"
          d="M37 40h12v-3h7v-4h10v3h6v3h17v3H37Zm68-1h9v-3h13v3h8v3h-30Z"
        />
      </g>
      <g :id="id + 'pine'">
        <path fill="#5f4636" d="M-1 0v-12h3V0Z" />
        <path
          fill="#174954"
          d="M-7-5v-7h2v-8h2v-8h2v-6h2v5h2v8h2v7h2v10H4v2h-8v-3Z"
        />
        <path
          fill="#24705b"
          d="M-7-6v-5h2v-9h2v-8h2v-5h2v8h1v7h2v5H1v5h-3v2Z"
        />
        <path fill="#64a342" d="M-6-10v-3h2v-7h2v-8h2v7h1v4h-3v5h-2v2Z" />
        <path fill="#bdd957" d="M-4-16v-3h2v3Zm2-6v-4h2v4Z" />
      </g>
      <g :id="id + 'crown'">
        <path
          fill="#12544d"
          d="M0 10h5V4h10V0h14v3h9v6h7v6h4v11h-5v5h-8v5H20v-3H9v-4H3v-6h-5v-9h2Z"
        />
        <path
          fill="#279055"
          d="M0 9h6V4h9V0h14v3h9v6h6v6h-4v5h-5v3h-9v3H15v-3H6v-5h-7v-5h1Z"
        />
        <path
          fill="#78ba35"
          d="M1 9h5V4h9V0h14v3h5v6h-6v4h-6v5h-7v-3H8v4H3v-4h-5v-4h3Z"
        />
        <path
          fill="#b9dd44"
          d="M6 7h3V4h6V0h14v4h-9v3h-7v4H6Zm12 5h4v2h-4Zm13 5h5v-2h4v4h-9Z"
        />
      </g>
      <g :id="id + 'oak'">
        <path
          fill="#48303b"
          d="M-9 0v-4h3v-22h-5v-8h-5v-7h-5v-5h9v6h4v5h4v-32h8v25h5v-6h7v-6h6v10h-5v7h-6v6H6v19h2v9h4v3Z"
        />
        <path fill="#985234" d="M-4-2v-29h3v-23h2v30h-2v17H1v5Z" />
        <use
          v-for="p in [
            '-43 -57',
            '-5 -58',
            '-22 -80',
            '-28 -65',
            '-53 -47',
            '8 -67',
          ]"
          :key="p"
          :href="'#' + id + 'crown'"
          :transform="'translate(' + p + ')'"
        />
      </g>
      <g :id="id + 'wing'">
        <path fill="#643c38" d="M-1 0v-35h9v25H2V0Z" />
        <path fill="#fffcce" d="M1-34h6v23H1Z" />
        <path
          fill="#d09154"
          d="M1-30h6v1H1Zm0 5h6v1H1Zm0 5h6v1H1Zm0 5h6v1H1ZM3-34h1v23H3Z"
        />
        <path fill="#ffc768" d="M-1-35h1v33h-1Z" />
      </g>
      <g :id="id + 'daisy'">
        <path fill="#0f594b" d="M0 0h3v29h-4V19h-5v-4h-5V9h6v3h5Z" />
        <path fill="#9dd844" d="M0 4h1v19H0ZM2 12h4V9h8v5H9v2H2Z" />
        <path
          fill="#ffedd1"
          d="M-3-9h6v5h4v-2h3v6H6v3h3v4H3v-2H1v4h-5V5h-5V0h4v-2h-5v-5h7Z"
        />
        <path fill="#fffdf3" d="M-3-9h6v6h6v3H0v4h-5V0h-5v-6h6v4h1Z" />
        <path fill="#f79529" d="M-4-3h7v1h2v5H-3v-1h-1Z" />
        <path fill="#ffe53b" d="M-3-3h5v3h-5Z" />
      </g>
    </defs>
    <rect
      width="512"
      height="180"
      :fill="'url(#' + id + (daylight ? 'dawn' : 'sky)')"
    />
    <g v-if="daylight">
      <path
        :fill="daylight.cloud"
        opacity=".57"
        d="M0 56h46v2H0zm18 4h41v1H18zm98 27h39v-3h32v3h12v2h-83zm63 6h37v1h-37zm114 4h19v-2h44v3h-63zm27-4h52v-1h10v3h-62zm73-53h72v2h-72z"
      />
      <g :transform="'translate(' + daylight.x + ' ' + daylight.y + ')'">
        <rect
          x="-78"
          y="-78"
          width="156"
          height="156"
          :fill="'url(#' + id + 'halo)'"
        />
        <g :fill="daylight.glow">
          <use :href="'#' + id + 'disc'" transform="scale(1.7)" opacity=".18" />
          <use
            :href="'#' + id + 'disc'"
            transform="scale(1.32)"
            opacity=".42"
          />
          <path
            opacity=".78"
            d="M14-18l4-5 2 2-5 4zm-33-4 5 5-2 1-5-4zM-35-1h13v2h-13Zm57 0h12v2H22Z"
          />
        </g>
        <use :href="'#' + id + 'disc'" :fill="daylight.sun" />
        <path
          fill="#fffdf0"
          opacity=".8"
          d="M-9-6h2v-3h3v-2h7v1h-5v2h-4v3h-2v3h-1Z"
        />
        <path
          :fill="daylight.cloud"
          opacity=".82"
          d="M-44 3h31v-1h9v2h-40zm13 3h15v1h-15zM9 7h30v2H9zm14-3h9v1h-9z"
        />
      </g>
    </g>
    <g class="drift">
      <path
        v-if="!daylight"
        fill="#bbeaff"
        opacity=".8"
        d="M66 31h30v2H66Zm4 4h15v1H70Zm52-10h20v2h-20Zm210 19h12v-2h10v4h-22Zm29-5h10v2h-10Zm-225 20h15v-3h14v4h-29Z"
      />
      <use
        :href="'#' + id + 'cloud'"
        :transform="
          daylight
            ? 'translate(43 32) scale(.35)'
            : 'translate(43 32) scale(.43)'
        "
      />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(350 15) scale(.55)"
      />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(-39 68) scale(1.11)"
      />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(312 57) scale(1.35)"
      />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(430 32) scale(1.8)"
      />
      <use
        :href="'#' + id + 'cloud'"
        v-if="!daylight"
        transform="translate(252 94) scale(.38)"
      />
    </g>
    <rect
      v-if="daylight"
      x="108"
      y="-8"
      width="296"
      height="117"
      :fill="'url(#' + id + 'clockShade)'"
    />
    <path
      fill="#174578"
      :transform="daylight ? 'translate(112 10) scale(.95)' : undefined"
      d="M197 82h3v1h2v1h2v-2h3v1h-2v2h-4v-1h-4Zm13-5h3v1h2v1h2v-2h4v1h-3v2h-5v-1h-3Zm4 11h3v1h2v-1h3v1h-2v1h-4v-1h-2Z"
    />
    <g :transform="daylight ? 'translate(-25 -4)' : undefined">
      <g class="balloon">
        <path
          fill="#b53d4a"
          d="M118 59h2v-4h3v-2h5v-2h6v2h4v2h3v4h2v11h-2v4h-3v3h-3v4h-8v-4h-3v-3h-3v-4h-3Z"
        />
        <path
          fill="#ff6743"
          d="M119 60h2v-4h4v-2h4v-2h5v2h3v2h2v3h2v8h-2v3h-5v4h-6v-2h-5v-3h-4Z"
        />
        <path
          fill="#ffeea2"
          d="M125 54h4v3h-3v4h-1v7h2v6h2v3h-3v-2h-2v-5h-2V59h2v-3h1Zm8-1h2v2h2v4h2v10h-2v4h-2v4h-2v-6h2V59h-2Z"
        />
        <path fill="#502f3b" d="M127 81h1v3h5v-3h1v7h-7Z" />
        <path fill="#ffae4f" d="M128 85h4v2h-4Z" />
      </g>
    </g>
    <path
      :fill="daylight?.ridge ?? '#8bc1e5'"
      d="M0 113h31v-6h13v-4h13v5h12v6h16v6h29v-7h23v-5h10v8h21v7h47v-6h21v3h18v6h43v-9h9v-6h12v-4h9v-6h10v-6h6v-6h8v6h7v3h5v8h11v6h15v-9h12v-7h18v-6h9v-4h6v5h8v5h7v7h19v12h54v58H0Z"
    />
    <path
      :fill="daylight?.snow ?? '#e2f5fc'"
      d="M316 108h9v-6h7v-4h5v-6h6v-4h8v6h7v4h5v7h7v6h-13v-4h-6v-5h-7v6h-6v-4h-6v5h-16Zm84-12h19v-6h9v-4h6v5h8v6h7v6h-8v-3h-9v-5h-5v7h-5v4h-6v-7h-16Z"
    />
    <g :transform="daylight ? 'translate(-35 8)' : undefined">
      <path
        :fill="daylight?.hills ?? '#629bd3'"
        d="M70 154v-11h16v-7h11v-6h10v-7h12v-9h7v-5h7v-6h9v-7h6v-4h7v-7h5v-5h7v5h5v5h6v8h6v6h10v5h9v-4h6v-5h8v6h5v3h5v6h8v6h10v6h11v5h6v7h17v6h21v23H70Z"
      />
      <path
        :fill="daylight?.snow ?? '#fffdf3'"
        d="M105 128v-5h14v-9h7v-5h7v-6h9v-7h6v-4h7v-7h5v-5h7v5h5v5h6v8h6v6h10v5h8v-4h7v-5h8v6h5v3h5v6h8v6h6v5h-12v-5h-7v-4h-5v4h-5v-7h-8v2h-5v7h-6v-4h-4v-8h-6v-3h-6v-3h-4v6h-4v-8h-5v-5h-4v6h-5v7h-5v3h-4v-8h-6v7h-7v5h-7v-3h-6v8h-6v5Z"
      />
      <path
        :fill="daylight?.shade ?? '#b0d7fa'"
        d="M165 81h3v5h4v5h5v7h7v7h8v4h-10v-3h-7v-6h-4v-5h-3v-4h-3Zm-12 17h4v-7h4v7h-3v5h-3v4h-6v-4h4Zm55 15v-5h6v-4h3v3h4v5h-6v-2h-3v3ZM143 119h6v-5h5v8h-6v4h-5Zm40 0h4v5h4v4h-8Z"
      />
    </g>
    <path
      :fill="daylight?.hills ?? '#498bbc'"
      d="M0 114h13v5h10v3h20v-4h11v6h7v-4h11v5h11v5h16v4h11v-3h19v-5h8v5h19v-6h12v-6h7v7h6v5h6v5h17v-6h12v-4h5v5h9v5h24v7h56v-11h22v-6h26v-5h17v-5h15v7h14v6h32v-8h17v-4h11v-5h20v6h12v4h13v5h13v53H0Z"
    />
    <path
      :fill="daylight?.cloud ?? '#d2f3ff'"
      opacity=".75"
      d="M76 134h23v-3h11v2h26v3H76Zm92 3h31v2h-31Zm56-7h16v-3h14v3h23v2h-53Zm103-12h22v-2h14v2h25v2h-61Z"
    />
    <rect y="165" width="512" height="52" fill="#397f72" />
    <path
      v-for="line in forest"
      :key="line.color"
      :fill="line.color"
      :d="line.d"
    />
    <path
      fill="#a5ce48"
      d="M0 155h35v4h26v4h24v5h18v2h32v5h32v3h74v-6h51v-3h33v-3h31v-5h19v-4h24v-4h41v4h20v4h33v-6h19v63H0Z"
    />
    <path
      fill="#6fb23c"
      d="M0 154h23v6h28v5h22v6h23v4h33v5h18v3H0Zm305 25h34v-4h31v-6h23v-4h17v-7h28v5h34v5h40v17H305Z"
    />
    <path
      :fill="daylight?.haze ?? '#72cee1'"
      d="M0 179h235v7h-24v4h-9v8h-48v3H0Z"
    />
    <path
      :fill="daylight?.sun ?? '#d5fdff'"
      d="M95 185h29v1H95Zm44 0h42v1h-42Zm24-3h33v1h-33Zm15 6h12v1h-12Zm-99 4h33v1H79Z"
    />
    <path
      fill="#479951"
      d="M0 175h40v4h41v6h20v5h52v10H0ZM190 194v-6h14v-3h14v-4h28v-4h102v-2h55v-4h46v-2h63v32Z"
    />
    <use
      v-for="t in trees"
      :key="t[0]"
      :href="'#' + id + 'pine'"
      :transform="`translate(${t[0]} ${t[1]}) scale(${t[2]})`"
    />
    <rect width="512" height="100" y="188" :fill="'url(#' + id + 'grass)'" />
    <path
      fill="#e3ea5a"
      d="M0 184h34v4h26v4h54v4h47v3h35v4h45v4H0ZM347 200v-3h32v-3h26v-6h41v-4h66v16Z"
    />
    <path v-for="p in dots" :key="p.color" :fill="p.color" :d="p.d" />
    <path
      fill="#ae8133"
      d="M277 192h8v8h-15v5h-17v5h13v5h17v7h-15v6h-53v6h-58v-6h26v-5h22v-5h25v-6h5v-6h11v-4h14v-4h17Z"
    />
    <path
      fill="#ffdb83"
      d="M277 191h8v8h-13v4h-18v4h12v5h12v6h-12v5h-23v5h-39v7h-46v-7h25v-4h30v-4h23v-4h13v-5h-11v-6h10v-4h16v-5h13Z"
    />
    <use :href="'#' + id + 'oak'" transform="translate(88 198) scale(.98)" />
    <use :href="'#' + id + 'oak'" transform="translate(421 192) scale(1.18)" />
    <use :href="'#' + id + 'oak'" transform="translate(502 196) scale(.92)" />
    <path fill="#844a42" d="M218 190h44v3h-44Zm107 0h44v3h-44Z" />
    <path fill="#fff1bc" d="M218 189h44v2h-44Zm107 0h44v2h-44Z" />
    <g
      v-for="x in [219, 232, 245, 258, 326, 339, 352, 365]"
      :key="x"
      :transform="`translate(${x} 187)`"
    >
      <path fill="#995d44" d="M0 1h1V0h2v1h1v8H0Z" />
      <path fill="#ffe8b5" d="M0 1h1V0h1v8H0Z" />
    </g>
    <path
      fill="#f3a955"
      d="M262 209h6v1h-6Zm-24 13h8v2h-8Zm-15 4h3v2h-3Zm33-11h4v1h-4Zm29-15h4v1h-4Z"
    />
    <g
      v-for="x in [69, 81, 412, 425]"
      :key="x"
      :transform="`translate(${x} 192)`"
    >
      <path fill="#217648" d="M-5 5V2h3v-5h6v4h2v5H-5Z" />
      <path fill="#98d53c" d="M-5 1h4v-4h4v4H0v3h-5Z" />
    </g>
    <g
      v-for="p in ['139 194', '159 202', '356 199']"
      :key="p"
      :transform="'translate(' + p + ')'"
    >
      <path fill="#397436" d="M-3 7h15v2H-3Z" />
      <path fill="#403445" d="M2 5h2v3H2Zm5 0h2v3H7Z" />
      <path fill="#fff7d9" d="M0 0h2v-2h7v2h2v4H9v2H2V4H0Z" />
      <path fill="#413746" d="M7 1h6v3h-1v2H8V4H7Z" />
      <path fill="white" d="M9 2h1v1H9Z" />
    </g>
    <g transform="translate(282 151)">
      <path fill="#608734" d="M-23 42v-4h52v-3h25v3h-6v4H28v2H-8v-2Z" />
      <path fill="#5f3d37" d="M-18 40V26h2V13h2V-2h27v13h2v13h2v16Z" />
      <path fill="#ffeac1" d="M-16 38V26h2V13h2V-1h23v14h2v13h2v12Z" />
      <path fill="#c88359" d="M5-1v13H3v13H5v13h10V26h-2V13h-2V-1Z" />
      <path
        fill="#8f4e3e"
        d="M-15 0h29v5h-29ZM-19 22h37v3h-37ZM-18 38h35v3h-35Z"
      />
      <path
        fill="#5c3035"
        d="M-17 1v-5h3v-4h4v-3h4v-3h4v-6h3v6h4v3h5v3h4v4h3v5Z"
      />
      <path fill="#ce4a32" d="M-15-1v-2h3v-4h3v-3h5v-2h7v2h5v3h4v4h3v2Z" />
      <path fill="#ff9850" d="M-13-2v-2h4v-3h3v-2h3v-2h3v3h-3v4h-3v2Z" />
      <path
        fill="#56373a"
        d="M-6 39V29h2v-2h5v2h2v10ZM-7 9h6v9h-6ZM7 9h3v9H7Z"
      />
      <path fill="#338099" d="M-6 10h4v3h-4Zm0 4h4v3h-4Z" />
      <path fill="#915037" d="M-4 38V29H0v9Z" />
      <path
        fill="#e1ae76"
        d="M-11 6h4v1h-4Zm-1 13h5v1h-5Zm16-1h3v2H4Zm-16 13h3v2h-3Zm1 3h4v1h-4Z"
      />
      <path fill="#ffce61" d="M-4 33h2v2h-2Z" />
      <path fill="#47343d" d="M15 14h6v-8h5v8h9v3h3v4h4v4h-2v14H14Z" />
      <path fill="#e1a16d" d="M22 7h3v8h-3Z" />
      <path fill="#f3c28b" d="M16 24h22v13H16Z" />
      <path fill="#843a34" d="M14 15h21v3h3v4h3v4H14Z" />
      <path fill="#d85331" d="M14 15h19v3h3v3h3v2H14Z" />
      <path
        fill="#ff9e4f"
        d="M15 15h18v2H15Zm2 5h4v1h-4Zm9-2h4v1h-4Zm7 3h4v1h-4Z"
      />
      <path fill="#64403a" d="M19 27h6v7h-6Zm11 0h6v7h-6Z" />
      <path fill="#58abb1" d="M20 28h4v4h-4Zm11 0h4v4h-4Z" />
      <path
        fill="#227446"
        d="M17 37v-3h4v-2h3v3h5v4H16Zm14 0v-3h5v-2h5v5h5v3H31Z"
      />
      <path
        fill="#ff6890"
        d="M20 33h2v2h-2Zm4 2h2v2h-2Zm11-1h2v2h-2Zm4-2h2v2h-2Z"
      />
      <g transform="rotate(29)">
        <g class="rotor">
          <use
            v-for="deg in sails"
            :key="deg"
            :href="'#' + id + 'wing'"
            :transform="'rotate(' + deg + ')'"
          />
        </g>
      </g>
      <path fill="#56353c" d="M-4-3h8v6h-8Z" />
      <path fill="#ffca68" d="M-2-2h4v4h-4Z" />
    </g>
    <path
      fill="#388f48"
      d="M0 211h41v4h37v8h54v4h106v3h71v-5h52v-4h78v-6h73v73H0Z"
    />
    <path v-for="p in blades" :key="p.color" :fill="p.color" :d="p.d" />
    <path v-for="p in flowers" :key="p.color" :fill="p.color" :d="p.d" />
    <use
      v-for="p in [
        '18 264',
        '36 277',
        '113 269',
        '134 278',
        '205 263',
        '229 274',
        '262 285',
        '341 254',
        '359 269',
        '378 262',
        '453 276',
        '471 250',
        '499 267',
      ]"
      :key="p"
      :href="'#' + id + 'daisy'"
      :transform="'translate(' + p + ')'"
    />
    <g
      v-for="(b, i) in visitors"
      :key="i"
      :transform="`translate(${b[0]} ${b[1]})`"
    >
      <g
        class="flutter"
        :style="{ animationDuration: b[3] + 's', animationDelay: -i * 2 + 's' }"
      >
        <g class="beat" :style="{ animationDelay: -i * 0.2 + 's' }">
          <path
            fill="#453247"
            d="M-1 0v-2h-3v-2h-3v5h2v3h4v2h2V4h4V1h2v-5H4v2H1v2Z"
          />
          <path
            :fill="b[2]"
            d="M-2 0v-1h-2v-2h-2v3h2v2h2ZM2 0v-1h2v-2h2v3H4v2H2Z"
          />
        </g>
      </g>
    </g>
    <!-- A picnic beside the lane, visible even in the portrait crop. -->
    <g v-if="daylight" transform="translate(222 238)">
      <path
        fill="#18563c"
        opacity=".8"
        d="M4 3H62V8H66V12H71V17H76V20H68V22H-5V18H-11V14H-6V8H-2V5H4Z"
      />
      <path
        fill="#a92e47"
        d="M5 0H57V3H62V6H66V10H70V14H74V17H-10V14H-6V10H-3V7H0V4H3V2H5Z"
      />
      <path
        fill="#ff7465"
        d="M6 1H56V3H60V6H64V10H68V13H71V15H-7V13H-4V10H-1V7H2V4H5V2H6Z"
      />
      <path fill="#ffd7ad" d="M5 2H58V4H5ZM0 7H65V9H0ZM-4 12H69V14H-4Z" />
      <path
        fill="#fff3c9"
        opacity=".75"
        d="M9 1H13L5 15H0ZM19 1H23L18 15H14ZM29 1H33V15H29ZM38 1H42L47 15H43ZM49 1H53L62 15H57Z"
      />
      <!-- Wicker basket and a baguette -->
      <path
        fill="#833f3f"
        d="M9-3H28V1H27V8H10V6H9ZM12-4V-9H14V-12H22V-10H24V-3H22V-9H20V-10H15V-8H14V-3Z"
      />
      <path
        fill="#ffbd58"
        d="M11 0H25V6H11ZM17-2V-5H19V-7H21V-9H23V-11H26V-13H29V-12H30V-9H28V-7H26V-4H24V-2Z"
      />
      <path
        fill="#fff0a1"
        d="M10-2H27V0H10ZM18-5H20V-4H18ZM22-9H24V-7H22ZM26-12H28V-10H26Z"
      />
      <path fill="#b66833" d="M12 2H25V3H12ZM14 0H15V6H14ZM21 0H22V6H21Z" />
      <path
        fill="#fffae8"
        d="M33 8H35V7H45V8H47V10H45V11H35V10H33ZM50-2H56V4H50Z"
      />
      <path fill="#f35148" d="M35 6H39V10H35ZM40 7H44V10H40Z" />
      <path fill="#278355" d="M37 4H39V6H37ZM41 6H43V7H41Z" />
      <path fill="#36465c" d="M48-8H56V-6H57V3H56V5H48V3H47V-6H48Z" />
      <path fill="#f9faf1" d="M49-7H55V-5H49ZM49-3H55V3H49Z" />
      <path fill="#1ca0a6" d="M49-3H55V0H49ZM51 1H54V3H51Z" />
    </g>
    <g v-if="daylight">
      <rect width="512" height="174" y="114" :fill="'url(#' + id + 'shadow)'" />
      <g :opacity="daylight.low">
        <path
          fill="#ffcb68"
          d="M276 161h4v3h-4Zm0 4h4v3h-4Zm26 14h4v4h-4Zm11 0h4v4h-4Z"
        />
        <path fill="#fff2b1" d="M276 161h2v3h-2Zm26 18h2v4h-2Zm11 0h2v4h-2Z" />
        <g class="smoke" fill="#ffedd9" opacity=".65">
          <path
            d="M304 154h3v2h-3zm2-6h5v3h-5zm4-6h8v3h-8zm6-6h4v-2h6v4h-10z"
          />
        </g>
      </g>
    </g>
    <rect width="512" height="288" :fill="'url(#' + id + 'edge)'" />
  </svg>
</template>
<style scoped>
.field {
  display: block;
  pointer-events: none;
}
.rotor {
  animation: wind 25s linear infinite;
}
.drift {
  animation: drift 60s ease-in-out infinite alternate;
}
.balloon {
  animation: rise 19s ease-in-out infinite alternate;
}
@keyframes rise {
  to {
    transform: translate(8px, -13px);
  }
}
.flutter {
  animation: fly 12s ease-in-out infinite alternate;
}
.beat {
  animation: beat 1.1s steps(6) infinite;
}
@keyframes wind {
  to {
    transform: rotate(360deg);
  }
}
@keyframes drift {
  to {
    transform: translateX(19px);
  }
}
@keyframes fly {
  30% {
    transform: translate(6px, -9px) rotate(15deg);
  }
  65% {
    transform: translate(17px, 4px) rotate(-17deg);
  }
  to {
    transform: translate(29px, -7px) rotate(28deg);
  }
}
@keyframes beat {
  35%,
  90% {
    transform: scaleX(0.45);
  }
  60% {
    transform: scaleX(1);
  }
}
.smoke {
  animation: smoke 9s steps(10) infinite;
}
@keyframes smoke {
  0%,
  100% {
    opacity: 0;
  }
  35% {
    opacity: 0.65;
  }
  100% {
    transform: translate(6px, -7px);
  }
}
.paused * {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
  }
}
</style>
