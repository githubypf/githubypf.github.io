<script setup lang="ts">
import { useId } from 'vue'
import { perches } from './album'
const id = useId()
defineProps<{ light: number }>()
</script>
<template>
  <svg viewBox="0 0 320 140" shape-rendering="crispEdges" aria-hidden="true">
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop :stop-color="['#6ac6f1', '#9096d8', '#77d8d1'][light]" />
        <stop
          offset=".7"
          :stop-color="['#fffdd5', '#ffc17e', '#fffac2'][light]"
        />
      </linearGradient>
      <linearGradient :id="id + 'pool'" x2="0" y2="1">
        <stop :stop-color="['#c1fbde', '#ffe0ac', '#efffba'][light]" />
        <stop
          offset=".5"
          :stop-color="['#59cbcc', '#e09497', '#6ad9b7'][light]"
        />
        <stop
          offset="1"
          :stop-color="['#2784ac', '#695a9a', '#2a9895'][light]"
        />
      </linearGradient>
      <g :id="id + 'leaf'">
        <path
          fill="#185755"
          d="M-27 4v-9h6v-5h7v-4h14v4h14v4h7v4h6v9h-5v4H11v4H1v-3h-14v-2h-8V4Z"
        />
        <path
          :fill="['#339256', '#a94134', '#519146'][light]"
          d="M-25 1v-8h6v-4h5v-4H2v4h11v4h7v4h5v6h-6v4h-8v2H5V6H-8V4h-10V1Z"
        />
        <path
          :fill="['#83c84d', '#ff844a', '#acd332'][light]"
          d="M-24 0v-8h5v-4h6v-4H1v3h9v4h8v4h4v4h-9v-2H8v3H2v-3h-5v-2h-6v4h-7v1Z"
        />
        <path
          :fill="['#d2ed6a', '#ffce63', '#ffee6a'][light]"
          d="M-22-5v-4h5v-4h5v-3H0v3h5v2h-8v2h-5v-2h-5v3h-6v3Zm19 5h4v2h-4Zm14-8h5v2h-5Z"
        />
        <path
          :fill="light === 1 ? '#e98445' : '#68b941'"
          d="M-12 6h4v2h-4Zm28 1h5v2h-5Zm-5-4h3v2h-3Z"
        />
      </g>
      <g :id="id + 'pine'">
        <path
          d="M0-28h2v5h2v5h3v3H4v2h3v4h2v3H6v3h5v3H-9v-3h4v-3h-3v-4h3v-4h3v-1h-3v-4h3v-5h2Z"
        />
      </g>
      <g :id="id + 'bank'">
        <path
          fill="#305962"
          d="M0 68h34v3h19v4h19v4h19v3h20v7H96v3H75v3H59v7H0Z"
        />
        <path
          fill="#89c94d"
          d="M0 67h38v3h22v3h19v5h18v2h15v4H92v3H71v4H50v3H0Z"
        />
        <path fill="#daed71" d="M22 84h17v-2h23v-2h21v2H69v3H49v2H22Z" />
        <path
          fill="#4a974c"
          d="M32 79v-3h7v-4h5v-6h3v5h3v-8h2v8h3v4h7v-3h4v5h7v2h-17v-2h-4v3Zm51 2v-3h4v-3h2v4h4v-2h3v4Z"
        />
        <path fill="#eaff87" d="M56 77h4v2h-4Zm-9 4h3v2h-3Zm26 0h3v2h-3Z" />
        <path
          fill="#3c3542"
          d="M0 0H26v39h14v6h13v3h12v8h10v8h34v6H72v-3H59v-7H44v-4H29v20h4v6h10v7H0Z"
        />
        <path
          fill="#744832"
          d="M0 0h23v42h15v5h14v3h11v8h10v8h32v3H73v-3H61v-7H46v-4H23v20h4v7h9v4H0Z"
        />
        <path
          fill="#bc7140"
          d="M13 21h7v22h-3v10h2v13h4v13h5v5h-8v-6h-4V65h-4V49H9V32h4Z"
        />
        <path
          fill="#a2cf44"
          d="M27 44h19v2h8v2H37v-2H27Zm38 19h12v2h9v-2h4v2h20v2H70v-2h-5Z"
        />
        <path
          fill="#285347"
          d="M61 52v-7h4v5h4v-4h2v-5h5v5h-3v6h-6v3h-5Zm-39-17h1v-5h4v-5h3v5h-2v5h-3v4h-3Z"
        />
        <path
          fill="#71c341"
          d="M62 50h-4v-5h5v5Zm5-1v-6h-4v-3h6v9Zm4-6v-5h7v4h-4v1ZM24 32v-5h-4v-3h6v8Zm5-6v-4h7v4h-3v3h-4Z"
        />
        <path fill="#ffd561" d="M29 36h3v3h-3Zm44 10h3v3h-3Zm-16 7h3v2h-3Z" />
        <use
          v-for="(p, j) in [
            [-2, 31],
            [17, 14],
            [54, 2],
            [77, -6],
            [26, -4],
            [6, 72],
          ]"
          :key="j"
          :href="'#' + id + 'leaf'"
          :x="p[0]"
          :y="p[1]"
        />
        <path fill="#27674a" d="M0 89h30v5h19v4h12v7h-5v5H41v4H23v6H0Z" />
        <path fill="#99d348" d="M0 86h34v5h13v4h15v6H44v4H33v4H0Z" />
        <path
          fill="#459645"
          d="M23 104v-8h-3v-5h4v4h2v-7h3v10h2v-4h5v4h-3v6Zm9-12h6v-2h4v3h-10Z"
        />
        <path fill="#f3f175" d="M38 99h6v2h-6Zm-4-10h4v2h-4Zm11 6h6v2h-6Z" />
      </g>
    </defs>
    <path :fill="'url(#' + id + 'sky)'" d="M0 0h320v90H0Z" />
    <path
      fill="#ffffdf"
      d="M103 21h13v-6h7v-4h13v4h8v5h5v3h-46Zm95 5h9v-5h5v-4h12v5h10v5h-36Z"
    />
    <path
      fill="#ffe998"
      d="M178 8h11v3h4v4h2v9h-3v4h-5v2h-10v-3h-4v-4h-2V14h3v-4h4Z"
    />
    <path
      fill="#88b8c2"
      d="M40 43h25V29h12v5h10v6h15v7h14v5h7v-5h9v-5h8v-6h7v-5h7v-6h13v8h6v6h11v6h9v5h9v6h55v25H40Z"
    />
    <path
      fill="#eaffef"
      d="M132 47v-5h8v-6h7v-5h7v-6h13v8h6v6h11v6h-9v-4h-9v-6h-5v4h-6v5h-6v-4h-5v4h-7v3Z"
    />
    <path
      fill="#77b6a4"
      d="M0 56h98v4h26v6h34v-4h15v-4h17v-7h17v-6h12v-8h13v-6h20v-6h68v62H0Z"
    />
    <use
      v-for="j in 28"
      :key="j"
      :href="'#' + id + 'pine'"
      :transform="
        'translate(' +
        (j * 10 + 12) +
        ' 79) scale(1 ' +
        (0.41 + ((j * 7) % 5) * 0.11 + Math.abs(j - 14) / 27) +
        ')'
      "
      :fill="j % 3 ? '#549e87' : '#427f78'"
    />
    <path :fill="'url(#' + id + 'pool)'" d="M0 77h320v63H0Z" />
    <path
      fill="#fff9cd"
      d="M120 79h84v1h-84Zm38 4h35v1h-35Zm-7 6h24v1h-24Zm20 5h15v1h-15Z"
    />
    <g class="waves">
      <rect
        v-for="j in 66"
        :key="j"
        :x="(j * 83) % 314"
        :y="79 + ((j * 17) % 61)"
        :width="4 + (j % 11)"
        :height="j % 3 ? 1 : 2"
        :fill="j % 3 ? '#ccffec' : '#208ca3'"
        opacity=".65"
      />
    </g>
    <use :href="'#' + id + 'bank'" />
    <use :href="'#' + id + 'bank'" transform="translate(320 -1) scale(-1 1)" />
    <path
      fill="#c7ed82"
      d="M102 108h13v1h6v2h-9v1h-10Zm105 13h8v-2h10v2h5v2h-10v2h-12Zm14-8h12v3h-12Z"
    />
    <path
      fill="#238b69"
      d="M100 112h19v1h-19Zm106 12h24v1h-24Zm15-8h12v1h-12Z"
    />
    <path fill="#ff9ab6" d="M212 116h3v-4h3v4h4v3h-10Z" />
    <path fill="#fff5ec" d="M214 116h3v3h-3Z" />
    <g
      v-for="([x, y], j) in perches.slice(4)"
      :key="j"
      :transform="'translate(' + x + ' ' + y + ')'"
    >
      <path fill="#168598" d="M-24 10h47v4h-6v2h-32v-2h-9Z" />
      <path fill="#394959" d="M-19 10V6h4V3h6V0H8v2h6v4h4v6h-37Z" />
      <path fill="#77868d" d="M-16 9V5h6V1H7v2h5v3H5v3Z" />
      <path fill="#cfd2b2" d="M-11 5V2h4V0H6v2H0v3Z" />
      <path fill="#ebfff1" d="M-24 11h12v2h-12Zm36 0h10v1H12ZM-9 15h13v1H-9Z" />
    </g>
    <use
      v-for="(p, j) in [
        [-6, 106],
        [8, 126],
        [36, 136],
        [62, 150],
        [96, 154],
        [232, 154],
        [281, 151],
        [310, 133],
        [323, 110],
      ]"
      :key="j"
      :href="'#' + id + 'leaf'"
      :x="p[0]"
      :y="p[1]"
    />
    <g
      v-for="(p, j) in [
        [9, 101],
        [19, 111],
        [36, 129],
        [48, 134],
        [22, 124],
        [312, 103],
        [298, 125],
        [310, 116],
      ]"
      :key="j"
      :transform="'translate(' + p.join(' ') + ')'"
    >
      <path fill="#204d44" d="M0 1h2v10H0V8h-4V5h4Z" />
      <path
        :fill="j % 3 ? '#ff8b79' : '#fffde3'"
        d="M-1-4h4v2h2v4H3v2h-4V2h-2v-4h2Z"
      />
      <path fill="#ffda45" d="M0-2h2v4H0Z" />
    </g>
  </svg>
</template>
