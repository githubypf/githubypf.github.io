<script setup lang="ts">
import { computed } from 'vue'
import type { Motion } from '../pets/motion'

const props = defineProps<{
  closed?: boolean
  dx?: number
  dy?: number
  coat?: number
  motion?: Motion
}>()
const coats = [
  { fur: '#efa046', shade: '#c26a32', light: '#ffc86b', brow: '#fff1be' },
  { fur: '#464355', shade: '#302c3c', light: '#676174', brow: '#ffbf73' },
  { fur: '#fff1d2', shade: '#deb58a', light: '#fffdf1', brow: '#e8a96a' },
]
const color = computed(() => coats[props.coat ?? 0] ?? coats[0])
const pose = computed(() => {
  const m = props.motion
  if (!m) return
  const { action: a, frame: f, curl, bite } = m
  const sleep = a === 'sleep',
    wake = a === 'wake',
    eat = a === 'eat',
    drag = a === 'drag'
  const play = a === 'play',
    pet = a === 'pet'
  const happy = pet || play
  const lick = eat && f >= 27 && f <= 34
  const yawn = wake && f >= 3 && f <= 10
  const wave = (period: number, offset = 0) =>
    Math.sin(((f + offset) * Math.PI * 2) / period)
  const wag = happy
    ? -16 + 21 * wave(5)
    : eat
      ? -10 + 15 * wave(8)
      : drag
        ? -16 + 7 * wave(12)
        : -6 + 7 * wave(23)
  const breath = Math.round(wave(36, -12))
  const relaxed = curl > 0.72
  const droop = drag
    ? 19
    : pet
      ? 21 + 8 * wave(9)
      : play
        ? 10 + 10 * wave(6)
        : curl * 33
  const twitch = sleep ? (f + 14) % 36 : (f + 8) % 47
  const flop = twitch < 5 ? [0, 9, -4, 4, 0][twitch] : 0
  return {
    head:
      'translate(' +
      (m.headX * 42) / 124 +
      ' ' +
      (m.headY * 42) / 124 +
      ') rotate(' +
      m.tilt +
      ' 18 16)',
    tail: 'rotate(' + Math.round(wag) + ' 30 34)',
    ears: [-droop - flop, -droop + (eat ? wave(5) * 6 : flop * 0.4)].map(
      Math.round,
    ),
    relax: relaxed,
    flank: Math.round(5 * curl),
    breath,
    scarf:
      'translate(' + Math.round(3 * curl) + ' ' + Math.round(curl * 6) + ')',
    paws: drag
      ? [1, 0].map((side) => Math.round((side ? 1 : -1) * 15 * wave(9)))
      : [0, 0],
    drag,
    happy,
    lick,
    drowsy: (sleep && f >= 3) || (wake && f < 4),
    squint:
      (pet && f > 0 && f < 22) ||
      lick ||
      yawn ||
      (eat && bite > 0.45) ||
      (play && f >= 6 && f <= 9),
    chewing: eat && f >= 5 && f < 27,
    jaw: yawn
      ? Math.round(3 * Math.sin(((f - 2) * Math.PI) / 9))
      : Math.round(3 * bite),
    tongue: happy ? Math.round(1 + wave(6)) : 0,
    lickLeft: f < 31,
    lickHigh: f === 28 || f === 29 || f === 32 || f === 33,
    reach: play && f >= 3 && f <= 12,
    wave: Math.round(9 * wave(6)),
    stretch: wake && f >= 5 && f <= 11,
  }
})
</script>

<template>
  <svg
    viewBox="0 0 42 42"
    shape-rendering="crispEdges"
    aria-hidden="true"
    fill="#422933"
    :style="motion ? { overflow: 'visible' } : undefined"
  >
    <!-- A loose tail rests on the floor when the puppy settles. -->
    <g
      v-if="pose?.relax"
      :transform="'translate(0 ' + Math.min(0, pose.breath) + ')'"
    >
      <path d="M26 32H34V30H37V29H40V30H41V32H42V37H41V39H39V40H26Z" />
      <path :fill="color.shade" d="M29 34H35V32H38V31H39V33H40V37H38V38H29Z" />
      <path :fill="color.fur" d="M29 34H37V32H39V36H37V37H29Z" />
      <path fill="#fff5da" d="M35 32H38V31H39V33H40V35H38V34H35Z" />
    </g>
    <g v-else :class="{ tail: !motion }" :transform="pose?.tail">
      <path d="M27 27h2v-3h3v-2h6v1h2v2h1v3h1v5h-1v3h-2v2h-4v1h-8Z" />
      <path
        :fill="color.shade"
        d="M29 28h2v-3h2v-1h5v2h1v2h1v6h-2v2h-4v1h-5Z"
      />
      <path :fill="color.fur" d="M30 28h1v-3h2v-1h5v2h1v2h1v4h-1v2h-2v1h-6Z" />
      <path fill="#fff5da" d="M30 28h1v-3h2v-1h5v2h1v2h-2v-1h-3v2h1v2h-5Z" />
      <path d="M31 31h5v-2h-2v-2h3v1h1v3h-1v1h-2v1h-4Z" />
    </g>
    <!-- Hind legs and bib -->
    <g v-if="pose?.drag">
      <path d="M9 22H27V31H29V37H28V40H22V37H14V40H8V37H7V31H9Z" />
      <path :fill="color.shade" d="M11 24H25V33H27V37H23V35H13V37H9V33H11Z" />
      <path :fill="color.fur" d="M11 26H25V34H11Z" />
      <path fill="#fff5da" d="M13 29H23V35H13ZM9 36H13V38H9ZM23 36H27V38H23Z" />
    </g>
    <g v-else-if="pose?.relax">
      <path d="M7 29H23V25H32V26H35V28H37V32H38V38H36V40H6V37H4V32H7Z" />
      <path
        :fill="color.shade"
        d="M9 30H22V27H32V28H34V29H35V33H36V37H34V38H7V33H9Z"
      />
      <path
        :fill="color.fur"
        :transform="'translate(0 ' + pose.breath + ')'"
        d="M12 32H23V28H32V29H34V33H35V36H12Z"
      />
      <path fill="#fff5da" d="M27 37H30V36H33V38H27Z" />
    </g>
    <g v-else :transform="pose ? 'translate(' + pose.flank + ' 0)' : undefined">
      <path d="M8 26h20v4h2v2h2v3h1v4h-2v1H5v-1H3v-4h1v-3h2v-2h2Z" />
      <path :fill="color.shade" d="M9 29h18v2h2v3h2v4H5v-4h2v-3h2Z" />
      <path :fill="color.fur" d="M10 29h16v3h2v4H7v-3h2v-2h1Z" />
      <path fill="#edc58e" d="M11 30h14v8H11ZM5 36h5v2H5Zm21 0h5v2h-5Z" />
      <path fill="#fff5da" d="M14 30h8v8h-8Z" />
    </g>
    <g v-if="!pose?.relax && !pose?.stretch">
      <g
        v-for="side in [1, -1]"
        :key="side"
        v-show="!(side === 1 && pose?.reach)"
        :transform="side === -1 ? 'translate(36) scale(-1 1)' : ''"
      >
        <g
          :transform="
            pose?.drag
              ? 'rotate(' +
                pose.paws[side === 1 ? 0 : 1] +
                ' 13 30) translate(0 -1)'
              : undefined
          "
        >
          <path d="M9 31h2v4h5v-2h1v3h1v5H9v-1H8v-4h1Z" />
          <path :fill="color.fur" d="M11 31h5v7h-5Z" />
          <path fill="#edc58e" d="M10 36h1v-1h5v1h1v3h-7Z" />
          <path fill="#fff8e4" d="M11 36h1v-1h4v3h-5Z" />
          <path fill="#cf9668" d="M12 38h1v1h-1Zm3 0h1v1h-1Z" />
        </g>
      </g>
    </g>
    <!-- Neck scarf -->
    <g :transform="pose?.scarf">
      <path
        d="M7 25h23v2h3v2h-1v2h-3v3h-3v-1h-2v-2h-2v1h-2v2h-4v-2h-2v-1h-4v-1H8v-2H7Z"
      />
      <path fill="#b52439" d="M9 26h18v3h-5v1h-2v2h-4v-2h-3v-1H9Z" />
      <path
        fill="#fa4745"
        d="M10 27h14v2h-4v1h-5v-1h-5Zm16 1h2v4h-2Zm3-1h2v2h-2Z"
      />
      <path fill="#ffda67" d="M17 29h2v2h-2Z" />
    </g>
    <g :transform="pose?.head">
      <g v-if="pose">
        <!-- Each ear pivots independently at the base. -->
        <g
          v-for="(angle, i) in pose.ears"
          :key="i"
          :transform="
            (i ? 'translate(36) scale(-1 1) ' : '') +
            'rotate(' +
            angle +
            ' 10 11)'
          "
        >
          <path d="M5 15V5H6V3H7V1H11V2H13V4H15V6H16V13H12V15Z" />
          <path :fill="color.fur" d="M7 14V5H8V3H11V4H12V6H14V13Z" />
          <path :fill="color.light" d="M7 12V5H8V3H11V4H9V6H8V12Z" />
          <path fill="#a55341" d="M8 13V6h2v1h1v2h2v3Z" />
          <path fill="#ffab87" d="M8 12V8h2v2h1v2Z" />
        </g>
        <path
          d="M2 17H3V15H4V13H6V11H8V10H10V8H13V6H23V8H26V10H28V11H30V13H32V15H33V17H34V23H33V25H31V27H28V28H8V27H5V25H3V23H2Z"
        />
        <path
          :fill="color.shade"
          d="M4 23V17H5V15H7V13H9V12H12V10H15V8H21V10H24V12H27V13H29V15H31V17H32V23H30V25H26V26H10V25H6V23Z"
        />
        <path
          :fill="color.fur"
          d="M4 20V18H5V15H7V13H9V11H11V10H13V9H15V8H21V9H23V10H25V11H27V13H29V15H31V18H32V20H29V22H7V20Z"
        />
        <path :fill="color.light" d="M11 11V10H13V9H15V8H21V9H18V10H14V11Z" />
      </g>
      <g v-else>
        <path
          d="M5 13V5H6V3H7V1H11V2H13V4H15V6H21V4H23V2H25V1H29V3H30V5H31V13H32V15H33V17H34V23H33V25H31V27H28V28H8V27H5V25H3V23H2V17H3V15H4V13Z"
        />
        <path
          :fill="color.shade"
          d="M7 14V5H8V3H11V4H12V6H14V8H22V6H24V4H25V3H28V5H29V14H30V16H31V18H32V23H31V24H29V25H26V26H10V25H7V24H5V23H4V18H5V16H6V14Z"
        />
        <path
          :fill="color.fur"
          d="M7 14V5H8V3H11V4H12V6H14V8H22V6H24V4H25V3H28V5H29V14H30V16H31V20H29V22H7V21H4V18H5V16H6V14Z"
        />
        <path
          :fill="color.light"
          d="M7 12V5H8V3H11V4H9V6H8V12ZM12 10V9H14V8H22V9H18V10ZM22 7H24V5H25V4H27V5H26V6H25V7H24V8H22Z"
        />
      </g>
      <path
        fill="#efb584"
        d="M4 20h6v2h16v-2h6v3h-1v1h-2v1h-3v1H10v-1H7v-1H5v-1H4Z"
      />
      <path
        fill="#fff5da"
        d="M4 19h4v1h4v-1h2v-1h2v-1h4v1h2v1h2v1h4v-1h3v4h-2v1h-3v1H10v-1H7v-1H5v-1H4Z"
      />
      <g
        v-for="side in [1, -1]"
        :key="'ear' + side"
        :transform="side === -1 ? 'translate(36) scale(-1 1)' : ''"
      >
        <path v-if="!pose" fill="#a55341" d="M8 12V6h2v1h1v2h1v1h-2v1H9v1Z" />
        <path v-if="!pose" fill="#ffab87" d="M8 11V8h2v2H9v1Z" />
        <path :fill="color.brow" d="M10 13v-1h1v-1h3v2Z" />
        <path
          v-if="pose?.happy || pose?.lick"
          fill="#ff8978"
          d="M5 19H11V22H6V21H5Z"
        />
        <path v-else fill="#ff967e" d="M6 20h4v2H6Z" />
      </g>
      <g fill="#281e2a">
        <path
          v-if="pose && coat === 1 && (pose.squint || pose.drowsy)"
          :fill="color.light"
          d="M7 16H8V15H13V16H14V19H7ZM22 16H23V15H28V16H29V19H22Z"
        />
        <path
          v-if="pose?.drowsy"
          d="M7 16h2v1h4v-1h1v2h-1v1H9v-1H7Zm15 0h1v1h4v-1h2v2h-2v1h-4v-1h-1Z"
        />
        <path
          v-else-if="closed || pose?.squint"
          d="M8 18v-2h1v-1h4v1h1v2h-2v-1h-2v1Zm14 0v-2h1v-1h4v1h1v2h-2v-1h-2v1Z"
        />
        <g v-else :transform="'translate(' + (dx ?? 0) + ' ' + (dy ?? 0) + ')'">
          <path
            v-for="x in [9, 23]"
            :key="x"
            :transform="'translate(' + x + ' 14)'"
            d="M0 1h1V0h2v1h1v4H3v1H1V5H0Z"
          />
          <path fill="#fff" d="M10 15h2v2h-2Zm14 0h2v2h-2Z" />
        </g>
        <g v-if="pose">
          <path d="M16 18H20V20H19V21H17V20H16Z" />
          <path fill="#986967" d="M16 18H18V19H16Z" />
          <g v-if="pose.jaw || pose.happy">
            <path
              :d="
                'M14 20H15V21H21V20H22V23H21V' +
                (23 + pose.jaw) +
                'H20V' +
                (24 + pose.jaw) +
                'H16V' +
                (23 + pose.jaw) +
                'H15V23H14Z'
              "
            />
            <path fill="#aa434c" :d="'M16 22H20V' + (23 + pose.jaw) + 'H16Z'" />
            <g
              v-if="pose.happy"
              :transform="'translate(0 ' + pose.tongue + ')'"
            >
              <path d="M15 22H21V25H20V26H19V27H17V26H16V25H15Z" />
              <path fill="#f17686" d="M16 22H20V25H19V26H17V25H16Z" />
              <path fill="#d65167" d="M18 22H19V24H18Z" />
            </g>
            <path
              v-else
              fill="#ff8190"
              :transform="'translate(0 ' + pose.jaw + ')'"
              d="M16 22H20V23H16Z"
            />
          </g>
          <path
            v-else-if="pose.drag"
            d="M17 21H19V22H20V24H19V25H17V24H16V22H17Z"
          />
          <path
            v-else-if="pose.chewing"
            d="M13 21H15V22H17V21H19V22H21V21H23V23H20V24H16V23H13Z"
          />
          <path
            v-else
            d="M13 21H14V22H17V20H19V22H22V21H23V23H22V24H19V23H17V24H14V23H13Z"
          />
          <g
            v-if="pose.lick"
            :transform="pose.lickLeft ? '' : 'translate(36) scale(-1 1)'"
          >
            <path fill="#b63f5c" d="M14 20H17V22H19V24H15V23H14Z" />
            <path
              fill="#ff8292"
              :d="
                pose.lickHigh
                  ? 'M13 20V18H14V17H17V22H18V23H15V22H14V20Z'
                  : 'M14 21H17V22H18V23H15V22H14Z'
              "
            />
          </g>
        </g>
        <g v-else>
          <path
            d="M16 18h4v2h-1v1h2v-1h1v2h-1v1h-1v2h-4v-2h-1v-1h-1v-2h1v1h2v-1h-1Z"
          />
          <path fill="#ff7c84" d="M17 22h2v2h-2Z" />
        </g>
      </g>
    </g>
    <g v-if="pose?.relax || pose?.stretch">
      <g
        v-for="i in [0, 1]"
        :key="i"
        :transform="
          'translate(' + (i ? 18 : 6) + ' ' + (pose.stretch ? -1 : 0) + ')'
        "
      >
        <path d="M0 37H2V36H8V37H10V38H11V41H0Z" />
        <path fill="#fff5da" d="M1 38H3V37H8V38H9V40H1Z" />
        <path fill="#d69572" d="M3 39H4V40H3ZM6 39H7V40H6Z" />
      </g>
    </g>
    <g
      v-if="pose?.reach"
      :transform="'translate(6 28) rotate(' + (-17 + pose.wave) + ' 0 7)'"
    >
      <path d="M-5 0V-4H-3V-6H2V-5H4V-3H5V2H4V9H-2V6H-3V3H-4V0Z" />
      <path :fill="color.fur" d="M-2 2H3V8H-2Z" />
      <path fill="#fff5da" d="M-4 0V-3H-2V-5H2V-4H3V-2H4V1H2V3H-2V2H-3V0Z" />
      <path
        fill="#e9877c"
        d="M-3 -3H-2V-1H-3ZM-1 -4H1V-2H-1ZM2 -3H3V-1H2ZM-2 0H-1V-1H1V0H2V2H-2Z"
      />
    </g>
  </svg>
</template>

<style scoped>
.tail {
  transform-origin: 72% 83%;
  animation: wag 1.65s ease-in-out infinite;
}
@keyframes wag {
  50% {
    transform: rotate(-12deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tail {
    animation: none;
  }
}
</style>
