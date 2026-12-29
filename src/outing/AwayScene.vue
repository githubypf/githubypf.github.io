<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ index: number }>()
const id = useId()
</script>
<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 320 134"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <g v-if="index === 0">
      <defs>
        <linearGradient :id="id + 'sky'" x2="0" y2="1">
          <stop stop-color="#228bdc" />
          <stop offset="1" stop-color="#a1edf8" />
        </linearGradient>
        <g :id="id + 'cloud'">
          <path
            fill="#d4f7ff"
            d="M0 19h8v-6h6V8h7V4h10V0h13v3h6v4h5v5h9v4h9v4h12v3H0Z"
          />
          <path
            fill="#fffdf3"
            d="M1 19h7v-6h6V8h7V4h10V0h13v3h6v4h5v5h9v4h9v4H55v-3H39v3H22v-3H12v3H1Z"
          />
        </g>
        <g :id="id + 'leaf'">
          <path fill="#237b56" d="M0 5h4V1h5V0h7v5h6v5H0Z" />
          <path fill="#8fc93f" d="M1 5h4V1h5V0h6v3h-5v2H7v2H1Z" />
        </g>
      </defs>
      <path :fill="'url(#' + id + 'sky)'" d="M0 0h320v67H0Z" />
      <path
        fill="#fff9b2"
        d="M79 9h12v2h4v4h2v11h-2v4h-4v2H79v-2h-4v-4h-2V15h2v-4h4Z"
      />
      <path
        fill="#ffe571"
        d="M80 11h10v2h4v4h1v7h-1v4h-4v2H80v-2h-3v-3h-2V16h2v-3h3Z"
      />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(-18 6) scale(1.13)"
      />
      <use :href="'#' + id + 'cloud'" transform="translate(48 25) scale(.58)" />
      <use
        :href="'#' + id + 'cloud'"
        transform="translate(116 11) scale(1.05)"
      />
      <use :href="'#' + id + 'cloud'" transform="translate(188 5) scale(.57)" />
      <path
        fill="#fff"
        d="M20 40h29v2H20Zm145-3h26v2h-26ZM83 24h18v2H83ZM0 49h32v3H0Z"
      />
      <path
        fill="#25659a"
        d="M98 11h4v2h2v2h-2v-1h-4Zm6 4v-2h2v-2h5v1h-4v3Zm7 7h3v2h2v-2h4v1h-3v2h-4v-2h-2Z"
      />
      <path
        fill="#559fbc"
        d="M0 48h9v3h11v4h16v4h33v-3h10v-4h11v3h8v3h18v-5h10v-5h21v6h14v6h63v9H0Z"
      />
      <path
        fill="#228690"
        d="M0 55h7v-3h11v3h6v3h12v2h8v3h47v-2h23v-5h12v-3h15v3h12v9H0Z"
      />
      <path fill="#1477c7" d="M0 63h320v71H0Z" />
      <path fill="#1caddd" d="M0 68h134v5h26v9h-29v6H95v7H43v11H0Z" />
      <path fill="#53dada" d="M0 87h30v-5h52v5h23v5H76v7h30v6H48v9H0Z" />
      <path fill="#a5f2ee" d="M0 96h25v-2h19v3h-9v3h38v5h25v6H66v6H0Z" />
      <g
        v-for="i in 46"
        :key="i"
        :transform="
          'translate(' + ((i * 79) % 150) + ' ' + (64 + ((i * 19) % 39)) + ')'
        "
      >
        <path :fill="i % 3 ? '#7ce6f9' : '#fffad9'" d="M0 0h5v1H0Z" />
      </g>
      <path
        fill="#fafff0"
        d="M66 65h31v1H66Zm6 2h13v1H72Zm5 3h12v1H77ZM61 74h19v1H61ZM52 78h12v1H52Z"
      />
      <path fill="#344c62" d="M26 73h22l-4 4H29Zm10-17h1v17h-1Z" />
      <path fill="#fffbee" d="M35 57v15h-9Zm3 3v12h8Z" />
      <path fill="#ff674e" d="M37 56h6l-6 3ZM28 73h16v1H28Z" />
      <!-- Cliff and the old brick tunnel. -->
      <path
        fill="#426b60"
        d="M214 66V52h17V41h13V28h13V16h11V8h8V0h44v127H205Z"
      />
      <path
        fill="#74a24a"
        d="M216 64V53h16V41h12V28h14V16h11V9h8V0h43v30h-12v5h-35v8h-22v10h-17v11Z"
      />
      <path fill="#55616a" d="M234 89V50h6V40h8v-7h9v-6h44v5h9v7h6v11h4v54Z" />
      <path
        fill="#978a78"
        d="M241 93V51h5V41h9v-6h12v-4h26v5h10v5h7v10h5v44Z"
      />
      <path fill="#182744" d="M247 91V55h4V44h9v-6h35v6h8v11h4v37Z" />
      <path
        stroke="#beb5a4"
        stroke-width="2"
        d="M278 28v9m-17-7 4 8m28-8-4 8m17-2-9 7m17 4-10 5"
      />
      <use
        v-for="p in [
          '236 34',
          '247 25',
          '263 17',
          '279 12',
          '296 10',
          '305 16',
          '305 23',
          '217 47',
        ]"
        :key="p"
        :href="'#' + id + 'leaf'"
        :transform="'translate(' + p + ')'"
      />
      <path
        fill="#4a4b57"
        d="M115 86h205v14H115Zm11 8h13v40h-13Zm57 0h14v40h-14Z"
      />
      <path fill="#c59f75" d="M121 91h199v5H121Zm7 9h5v27h-5Zm57 0h5v34h-5Z" />
      <path fill="#322f3b" d="M117 84h183v4H117Z" />
      <path fill="#d5dfe6" d="M118 84h181v1H118Z" />
      <path
        fill="none"
        stroke="#394a54"
        stroke-width="1"
        d="M0 2l71 18 105 3 80 14M132 13v73m-9-67h22m-21 1 7 9m2-1 8-8M194 43l-12-10 12-9 12 10-12 9"
      />
      <!-- Sun-yellow electric train. -->
      <path
        fill="#21344c"
        d="M141 80V47h4v-5h11v-4h82v3h14v4h5v37h-8v2h-16v-3h-60v3h-18v-3Z"
      />
      <path fill="#fff5c3" d="M145 48h108v29H145Z" />
      <path fill="#b5bdaf" d="M146 45h11v-4h80v3h14v3H146Z" />
      <path fill="#d8861f" d="M177 48h77v30h-77Z" />
      <path fill="#ffcd27" d="M144 48h33v31h-33Zm34 0h75v21h-75Z" />
      <path
        fill="#fff2b0"
        d="M145 49h30v2h-30Zm33 0h74v1h-74ZM144 67h108v3H144Z"
      />
      <path fill="#253b54" d="M146 52h12v13h-12Zm14 0h13v13h-13Z" />
      <path fill="#5a9eb2" d="M147 53h10v10h-10Zm14 0h11v10h-11Z" />
      <path fill="#d8f8ff" d="M147 53h5l-5 5Zm14 0h7l-7 7Z" />
      <g
        v-for="n in 6"
        :key="n"
        :transform="'translate(' + (169 + n * 12) + ' 52)'"
      >
        <path fill="#24374a" d="M0 0h10v13H0Z" />
        <path fill="#4e849a" d="M1 1h8v10H1Z" />
        <path fill="#a2d4d7" d="M1 1h8L1 7Z" />
      </g>
      <path fill="#b45a22" d="M147 72h5v4h-5Zm20 0h5v4h-5Zm9-23h2v31h-2Z" />
      <path fill="#fffbe0" d="M148 72h3v3h-3Zm20 0h3v3h-3Zm-11-3h5v2h-5Z" />
      <path fill="#445871" d="M150 78h20v3h-20Zm34-6h53v2h-53Z" />
      <!-- Wild grass, fence and picnic ledge. -->
      <path
        fill="#49874e"
        d="M0 107h37v5h30v-3h61v-6h38v4h40v-9h29v-7h42v-6h43v49H0Z"
      />
      <path
        fill="#a8d24d"
        d="M0 110h37v4h66v-3h44v-4h17v6h38v-4h53v-7h65v32H0Z"
      />
      <path fill="#f9de8d" d="M15 124h19v-5h37v-2h54v4h37v5h61v8H60v-4H15Z" />
      <path fill="#895033" d="M97 103h223v5H97Z" />
      <path fill="#fff1bc" d="M97 102h223v3H97Z" />
      <g
        v-for="n in 8"
        :key="n"
        :transform="'translate(' + (78 + 27 * n) + ' 98)'"
      >
        <path fill="#8b5136" d="M0 0h6v21H0Z" />
        <path fill="#ffdf92" d="M0 0h4v18H0Z" />
        <path fill="#fff6d2" d="M0 0h5v3H0Z" />
      </g>
      <use
        v-for="p in [
          '-7 107',
          '7 111',
          '23 117',
          '13 125',
          '84 129',
          '120 123',
          '134 126',
          '177 113',
          '196 120',
          '213 119',
          '245 107',
          '257 114',
          '275 109',
          '294 99',
          '304 95',
          '288 121',
          '216 128',
        ]"
        :key="p"
        :href="'#' + id + 'leaf'"
        :transform="'translate(' + p + ')'"
      />
      <g
        v-for="p in [
          '9 108',
          '22 115',
          '36 124',
          '128 123',
          '180 113',
          '201 118',
          '242 117',
          '274 110',
          '296 101',
          '308 118',
        ]"
        :key="p"
        :transform="'translate(' + p + ')'"
      >
        <path fill="#fff5df" d="M1 0h2v2h2v2H3v2H1V4h-2V2h2Z" />
        <path fill="#f29c22" d="M1 2h2v2H1Z" />
      </g>
    </g>
    <g v-else-if="index === 1">
      <defs>
        <linearGradient :id="id + 'dusk'" x2="0" y2="1">
          <stop stop-color="#f98865" />
          <stop offset="1" stop-color="#ffe4a1" />
        </linearGradient>
        <g :id="id + 'maple'">
          <path
            fill="#88302a"
            d="M-20 1v-8h4v-7h9v-4h14v3h8v6h6V2h-4v7H8v3H-7v-2h-8V6h-5Z"
          />
          <path
            fill="#d33b29"
            d="M-20 0v-8h4v-7h9v-4h14v3h8v6h6V0h-5v4H6v4H-4V5h-10V1Z"
          />
          <path
            fill="#ff7027"
            d="M-20-4v-4h4v-7h9v-4h14v3h8v6h4v4h-7v-3H5v4h-7v4h-5v-5h-6v4h-4v-2Z"
          />
          <path fill="#ffb632" d="M-15-9v-5h9v-4H6v3H0v3h-7v3h-4v-2h-2v2Z" />
          <path
            fill="#f35f26"
            d="M-12 2h4v2h-4Zm13 0h3v2H1Zm9-6h3v2h-3Zm6-4h2v3h-2Z"
          />
          <path fill="#ffbc28" d="M-7-8h2v2h-2ZM5-12h3v2H5ZM9 0h3v2H9Z" />
        </g>
        <g :id="id + 'stone'">
          <path fill="#4a3b44" d="M-9 0v-4h3v-4h4v-2h5v2h4v3h3v6H6v2H-5V1Z" />
          <path fill="#86605a" d="M-8 0v-4h3v-3h4v-2h4v3h3v3h2v2H3v2H-4v-1Z" />
          <path fill="#c49170" d="M-8-3v-2h3v-3h4v-1h4v3H0v2h-4v1Z" />
          <path fill="#ffcb80" d="M-5-7h3v-2h4v2h-3v1h-4Z" />
        </g>
        <g :id="id + 'window'">
          <path fill="#f1953a" d="M0 0h12v17H0Z" />
          <path fill="#ffda67" d="M0 4h12v12H0Z" />
          <path fill="#fff3a2" d="M1 7h3v8H1Z" />
          <path fill="#9e4d27" d="M5 0h2v17H5ZM0 5h12v1H0Zm0 6h12v1H0Z" />
        </g>
        <path :id="id + 'steam'" d="M0 0v-6h4v-6H2v-5h3v-5h3v5H5v5h3v7H5v5Z" />
      </defs>
      <path :fill="'url(#' + id + 'dusk)'" d="M0 0h320v85H0Z" />
      <path
        fill="#fff9c1"
        d="M102 11h18v2h6v5h4v5h2v16h-4v5h-4v4H98v-4h-5v-5h-2V23h3v-6h4v-4h4Z"
      />
      <path
        fill="#ffd29a"
        d="M0 16h72v-3h9v-2h16v3h7v4H0Zm110 7h20v-3h13v-4h19v3h9v6h-61Zm-65 6h49v2H45Z"
      />
      <path fill="#f09a6d" d="M85 35h43v2H85Zm46-27h17v1h-17Z" />
      <path
        fill="#c45c45"
        d="M0 37l27-19 18 17 21-7 32 19 18-7 20 4 25-18 25 12 35-20 20 15 26-9 53-18v81H0Z"
      />
      <path
        fill="#974748"
        d="M0 38l54 4 25 10 10-3 15 6 46-13 13 3 19-9 37 19 31-4 40-17 30 5v70H0Z"
      />
      <path fill="#662f35" d="M0 57h35v-4h27v6h49v-3h30v6h179v72H0Z" />
      <use
        v-for="p in [
          '18 46',
          '45 60',
          '70 61',
          '94 71',
          '118 72',
          '142 68',
          '277 46',
          '302 68',
          '17 82',
          '48 86',
        ]"
        :key="p"
        :href="'#' + id + 'maple'"
        :transform="'translate(' + p + ')'"
      />
      <path fill="#58302a" d="M0 81h160v23H0Z" />
      <path
        v-for="n in 19"
        :key="n"
        :transform="'translate(' + n * 8 + ' 80)'"
        fill="#b86233"
        d="M0 0h6v22H0Z"
      />
      <path fill="#ffb258" d="M0 80h160v3H0Z" />
      <path fill="#74382c" d="M0 89h150v2H0Z" />
      <!-- Timber inn, tiled eaves and paper lanterns -->
      <path fill="#462932" d="M156 39h113v49H156Z" />
      <path fill="#87402c" d="M156 43h110v19H156Z" />
      <path fill="#432b38" d="M136 39h11l27-25h72l29 25h10v4h-7v3H144v-3h-8Z" />
      <path fill="#70404a" d="M147 38l27-23h72l26 23Z" />
      <path
        fill="#ab5849"
        d="M153 35l21-20h72l6 5h-75l-18 15Zm17 0 18-16h4l-16 16Z"
      />
      <path fill="#3b2935" d="M169 11h83v6h-83Z" />
      <path fill="#f7a55a" d="M169 11h83v2h-83Zm-32 28h146v2H137Z" />
      <path
        v-for="i in 8"
        :key="i"
        :transform="'translate(' + (174 + i * 9) + ' 17)'"
        fill="#523141"
        d="M0 0h1l7 19H6Z"
      />
      <use
        v-for="n in 7"
        :key="n"
        :href="'#' + id + 'window'"
        :transform="'translate(' + (144 + 15 * n) + ' 47) scale(.93 .81)'"
      />
      <path fill="#40242d" d="M146 58h128l14 11H133Z" />
      <path fill="#8d4641" d="M150 59h119l8 6H143Z" />
      <path fill="#f5974c" d="M134 66h153v2H134Z" />
      <path fill="#613125" d="M145 69h130v22H145Z" />
      <use
        v-for="n in [0, 1, 2, 5, 6, 7]"
        :key="n"
        :href="'#' + id + 'window'"
        :transform="'translate(' + (149 + 15 * n) + ' 71)'"
      />
      <path fill="#271e2b" d="M193 69h33v21h-33Z" />
      <path fill="#35605a" d="M194 69h14v11h-14Zm16 0h15v11h-15Z" />
      <path fill="#e78435" d="M201 73h2v3h-2Zm15 0h2v3h-2Z" />
      <g
        v-for="x in [142, 188, 229, 273]"
        :key="x"
        :transform="'translate(' + x + ' 67)'"
      >
        <path fill="#331e2b" d="M-2 0h4v16h-4Z" />
        <path fill="#c62b23" d="M-3 4h6v2h2v7H3v2h-6v-2h-2V6h2Z" />
        <path fill="#ff8941" d="M-2 5h4v9h-4Z" />
        <path fill="#ffe38a" d="M-2 6h2v6h-2Z" />
      </g>
      <path
        fill="#532936"
        d="M0 10h10v17h5v21h6l17-21h7L24 57v22l9 23H6l6-28V51L0 34ZM308 28h9v80h-24l8-32v-8l-18-22h-10v-4h15l14 13Z"
      />
      <use
        v-for="p in [
          '18 12',
          '50 13',
          '68 19',
          '5 33',
          '45 38',
          '15 55',
          '262 8',
          '286 14',
          '315 20',
          '275 34',
          '295 41',
          '318 54',
          '312 75',
        ]"
        :key="p"
        :href="'#' + id + 'maple'"
        :transform="'translate(' + p + ') scale(1.32)'"
      />
      <!-- Hot spring with amber reflections -->
      <path fill="#b0663d" d="M0 95h112v-5h208v44H0Z" />
      <path
        fill="#348c8b"
        d="M95 103h20v-6h43v-4h102v4h30v6h20v12h-17v8h-30v5H146v-5h-36v-11H95Z"
      />
      <path
        fill="#6bcabb"
        d="M111 104h19v-5h50v-2h62v4h33v7h18v5h-18v7h-44v4h-72v-4h-27v-7h-21Z"
      />
      <path fill="#ace7cb" d="M127 106h59v-4h40v3h31v7h-25v5h-70v-4h-35Z" />
      <path
        fill="#ffe5a2"
        d="M149 99h32v1h-32Zm10 3h12v2h-12Zm-16 5h24v1h-24Zm89-9h19v2h-19Zm-3 6h18v2h-18Zm-11 5h20v1h-20Zm-8 5h10v1h-10Z"
      />
      <g
        v-for="i in 25"
        :key="i"
        :transform="
          'translate(' +
          (135 + ((i * 31) % 132)) +
          ' ' +
          (101 + ((i * 5) % 19)) +
          ')'
        "
      >
        <path fill="#ecfbe7" d="M0 0h7v1H0Z" />
      </g>
      <use
        v-for="p in ['139 102', '177 95', '213 111', '249 103', '273 113']"
        :key="p"
        :href="'#' + id + 'steam'"
        :transform="'translate(' + p + ')'"
        fill="#fff8d5"
        opacity=".56"
      />
      <use
        v-for="p in [
          '98 94',
          '114 93',
          '129 92',
          '152 92',
          '167 91',
          '180 92',
          '225 94',
          '244 91',
          '264 94',
          '285 94',
          '296 100',
          '310 103',
          '295 117',
          '277 123',
          '259 125',
          '233 130',
          '207 130',
          '185 129',
          '161 127',
          '139 121',
          '120 117',
          '106 107',
          '92 103',
        ]"
        :key="p"
        :href="'#' + id + 'stone'"
        :transform="'translate(' + p + ') scale(1.3)'"
      />
      <path fill="#985335" d="M0 102h92v6h19v8h21v6h23v12H0Z" />
      <path
        fill="#da8948"
        d="M0 103h92v4H0Zm0 6h110v6H0Zm0 8h131v6H0Zm0 8h149v8H0Z"
      />
      <path fill="#ffbe74" d="M3 109h100v1H3Zm0 9h122v1H3Zm0 8h141v1H3Z" />
      <use
        v-for="p in ['0 112', '16 127', '32 137', '290 134', '318 119']"
        :key="p"
        :href="'#' + id + 'maple'"
        :transform="'translate(' + p + ')'"
      />
      <g
        v-for="p in [
          '78 26',
          '94 44',
          '119 57',
          '48 72',
          '117 41',
          '78 126',
          '43 119',
          '98 112',
          '156 109',
          '263 111',
          '198 118',
        ]"
        :key="p"
        :transform="'translate(' + p + ')'"
      >
        <path fill="#e13a18" d="M0 2h2V0h1v2h2v2H3v1H2V4H0Z" />
        <path fill="#ffae25" d="M2 1h1v2H2Z" />
      </g>
    </g>
    <g v-else>
      <defs>
        <linearGradient :id="id + 'night'" x2="0" y2="1">
          <stop stop-color="#081334" />
          <stop offset=".48" stop-color="#15426c" />
          <stop offset="1" stop-color="#9296df" />
        </linearGradient>
        <linearGradient :id="id + 'lights'" x2="0" y2="1">
          <stop stop-color="#147789" stop-opacity="0" />
          <stop offset=".45" stop-color="#25cfae" stop-opacity=".55" />
          <stop offset=".88" stop-color="#4bf5b5" />
          <stop offset="1" stop-color="#a3ffe6" />
        </linearGradient>
        <linearGradient :id="id + 'lake'" x2="0" y2="1">
          <stop stop-color="#5266aa" />
          <stop offset="1" stop-color="#102c62" />
        </linearGradient>
        <g :id="id + 'fir'">
          <path
            fill="#10243c"
            d="M-2 0v-5h-10v-3h3v-4h3v-3h-5v-2h3v-4h3v-3h-3v-3h3v-4h2v-5h2v-6h2v6h2v5h2v4h3v3H5v3h3v4h3v2H6v3h3v4h3v3H2v5Z"
          />
          <path
            fill="#7ba1c8"
            d="M-1-42h2v5h2v6h2v4h3v3H5v-2H2v-2h-4v2h-4v2h-3v-3h3v-4h3v-6h2Zm-4 18h3v-3h3v3h4v3h3v4h3v2H5v-2H1v-3h-3v3h-4v2h-5v-2h3v-4h3ZM-8-12h3v-3h3v-2h4v3h4v2h3v3h3v2H5v-2H1v-2h-4v2h-4v2h-5v-2h4Z"
          />
          <path
            fill="#d2f3ff"
            d="M-1-43h2v6h2v5H0v3h-3v2h-4v-2h2v-3h2v-5h2Zm-3 20h3v-2h2v4h-3v2h-4v2h-4v-2h3v-2h3Zm-2 10h3v-3h4v2h-2v2h-3v2h-5v2h-3v-2h3Z"
          />
        </g>
        <g :id="id + 'skyline'">
          <path
            fill="#526396"
            d="M0 58l37-21 22 17 20-9 24 11 31-23 23 14 28-23 37 31 16-11 19 10 16-14 47 20v16H0Z"
          />
          <path
            fill="#283f78"
            d="M85 66l49-33-4 10 5 1-13 12 4 2-23 9ZM129 68l56-44-13 23 20 20ZM176 58l9-34 6 21 24 20Z"
          />
          <path
            fill="#90c2e6"
            d="M133 33l26 16-12-2-3-4-3 4-6-4-2 10-3-6-13 6Zm35 19 17-28 37 31-19-7 4 9-16-16-3 5-6-8-12 15 2-8-16 8Z"
          />
          <path
            fill="#effaff"
            d="M155 49l30-25 23 19-16-8-7-6-1 6-7 7 2-7-11 9 2-5ZM119 44l15-11 12 8-8-2-5-3-6 7 1-4Z"
          />
          <path
            fill="#243666"
            d="M0 58l50 6 33-10 34 8 41-8 29 9 24-11 22 6 32-8 55 5v21H0Z"
          />
          <path
            fill="#122849"
            d="M0 66h65v-4h15v3h32v3h44v-3h27v4h37v-3h21v-6h79v16H0Z"
          />
          <path
            fill="#94c2e6"
            d="M0 73h71v-2h42v2h22v-1h23v2h43v-2h53v-5h66v9H0Z"
          />
        </g>
      </defs>
      <path :fill="'url(#' + id + 'night)'" d="M0 0h320v77H0Z" />
      <!-- The aurora folds behind the ridgeline. -->
      <path
        :fill="'url(#' + id + 'lights)'"
        d="M0-12h216c-36 11-68 5-84 30S76 44 49 24 17 25 0 42Z"
      />
      <path fill="#98fddb" d="M0 41q24-34 51-17t47 11Q70 44 49 26T0 43Z" />
      <path
        :fill="'url(#' + id + 'lights)'"
        d="M82-6h238v30q-24-26-66-4t-72 0Q153 5 132 32q-18 17-41 19 24-9 29-20Z"
      />
      <path
        fill="#7bffca"
        d="M127 38q25-41 59-18 42 21 65 0-27 21-62 4-32-21-62 14Z"
      />
      <path
        fill="#7b46cc"
        opacity=".37"
        d="M212 30q19 14 56-3t52 8v14q-35-16-57-3t-51-16Z"
      />
      <path
        v-for="i in 49"
        :key="i"
        :transform="
          'translate(' + ((i * 61) % 320) + ' ' + ((i * 41) % 19) + ')'
        "
        fill="#9dffcf"
        opacity=".15"
        :d="'M0 0h1l-4 ' + (8 + (i % 19)) + 'Z'"
      />
      <g
        v-for="i in 114"
        :key="i"
        :transform="
          'translate(' + ((i * 139) % 320) + ' ' + ((i * i * 11) % 55) + ')'
        "
      >
        <path :fill="i % 3 ? '#dafbfc' : '#78ceee'" d="M0 0h1v1H0Z" />
      </g>
      <path
        v-for="p in [
          '18 9',
          '90 16',
          '122 32',
          '171 8',
          '210 15',
          '260 9',
          '298 27',
        ]"
        :key="p"
        :transform="'translate(' + p + ')'"
        fill="#ffffec"
        d="M-1-3h2v2h2v2H1v2h-2V1h-2v-2h2Z"
      />
      <use :href="'#' + id + 'skyline'" />
      <path :fill="'url(#' + id + 'lake)'" d="M0 76h320v58H0Z" />
      <use
        :href="'#' + id + 'skyline'"
        transform="translate(0 136.8) scale(1 -.8)"
        opacity=".55"
      />
      <path
        fill="#31d8ac"
        opacity=".45"
        d="M90 105h31v2h12v4h10v3h14v4h19v4h-27v-3h-11v-3h-14v-3H92Zm102 15h18v-4h17v-6h20v7h-13v5h-24v3h-18Z"
      />
      <path
        fill="#71c5d6"
        d="M119 112h14v1h-14Zm20 6h12v1h-12Zm69 5h10v1h-10Zm13-5h21v1h-21Z"
      />
      <path
        fill="#8faddf"
        d="M83 80h47v1H83Zm45 6h28v1h-28Zm42-4h23v1h-23Zm-7 16h31v1h-31Zm-20-4h27v1h-27Zm43 10h34v1h-34Zm8-16h38v1h-38Z"
      />
      <path
        fill="#465584"
        d="M202 81h14v-7h104v32h-23v-5h-28v-4h-24v-8h-33v-3h-10Z"
      />
      <path
        fill="#c7edff"
        d="M202 79h18v-7h19v-5h81v33h-27v-6h-24v-6h-18v-3h-13v-3h-36Z"
      />
      <use
        v-for="([x, y, s], i) in [
          [215, 77, 0.43],
          [226, 69, 0.68],
          [239, 67, 0.94],
          [266, 71, 1.1],
          [278, 73, 1.04],
          [293, 77, 0.77],
          [309, 81, 1.28],
          [320, 82, 1.18],
        ]"
        :key="i"
        :href="'#' + id + 'fir'"
        :transform="'translate(' + x + ' ' + y + ') scale(' + s + ')'"
      />
      <!-- Warm little cabin on the far shore. -->
      <path fill="#3c2935" d="M229 78V56l18-15h26l16 15v23Z" />
      <path fill="#a55337" d="M233 75V55l14-10 12 10v20Z" />
      <path fill="#653237" d="M259 56h26v19h-26Z" />
      <path fill="#482e39" d="M224 59l21-20h29l20 20h-36l-11-11-13 11Z" />
      <path fill="#87b6d7" d="M224 56l21-19h29l20 19h-35l-13-13-13 13Z" />
      <path
        fill="#eaffff"
        d="M224 54l21-19h29l18 18h-7v-2h-9v3h-11v-2h-5l-14-12-15 14Z"
      />
      <path fill="#5a3441" d="M265 31h7v13h-7Z" />
      <path fill="#d9f9ff" d="M264 30h9v3h-9Z" />
      <path
        fill="#daedff"
        opacity=".66"
        d="M265 27v-3h-6v-4h-8v-3h-4v-2h10v3h7v3h6v6Z"
      />
      <path fill="#291e34" d="M238 63h8v13h-8Z" />
      <path
        fill="#ffad42"
        d="M246 49h4v5h-4Zm3 12h7v8h-7Zm13 0h7v8h-7Zm12 0h7v8h-7Z"
      />
      <path fill="#fff286" d="M249 62h6v5h-6Zm14 0h5v5h-5Zm12 0h5v5h-5Z" />
      <path
        fill="#f8ac64"
        d="M226 81h5v1h-5Zm10 3h7v1h-7Zm-4 4h11v2h-11Zm-6 5h13v1h-13Zm-8 4h14v2h-14Zm4 5h8v1h-8Zm-15 6h9v1h-9Z"
      />
      <path
        fill="#5884ad"
        d="M0 78h57v9h25v6h26v7h18v7h-14v4h30v6h17v6h18v4h22v7H0Zm221 56v-7h24v-8h29v-7h46v22Z"
      />
      <path
        fill="#d1efff"
        d="M0 74h49v8h21v6h26v6h11v6H95v6h-7v5h29v4h17v6h23v6h20v7H0Zm203 60v-4h33v-6h18v-7h21v-9h45v26Z"
      />
      <path
        fill="#99c7e9"
        d="M0 98h48v6h16v3H37v4H0Zm66 29h32v2H66Zm-42-9h39v3H24Zm54-5h22v2H78Z"
      />
      <use
        v-for="([x, y, s], i) in [
          [-2, 88, 1.9],
          [16, 97, 1.68],
          [35, 92, 1.13],
          [48, 84, 0.8],
          [59, 85, 0.55],
          [75, 88, 0.43],
          [31, 107, 0.84],
          [291, 113, 1.1],
          [320, 120, 1.67],
          [268, 124, 1.1],
          [307, 132, 1.38],
          [247, 133, 0.77],
          [17, 134, 1.23],
          [-3, 138, 1.6],
          [38, 142, 0.76],
        ]"
        :key="i"
        :href="'#' + id + 'fir'"
        :transform="'translate(' + x + ' ' + y + ') scale(' + s + ')'"
      />
      <path
        fill="#fff"
        d="M80 119h16v-2h13v2h-7v2H80Zm45 8h18v2h-18Zm143-3h22v2h-22Zm-258 5h19v3H10Z"
      />
    </g>
  </svg>
</template>
