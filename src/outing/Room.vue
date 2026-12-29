<script setup lang="ts">
import { computed } from 'vue'
import { weather } from './weather'
import DecorArt from './DecorArt.vue'
defineProps<{ decor: number[] }>()
const sky = computed(
  () =>
    ({
      clear: ['#82d8fa', '#bff0ff', '#699dc9', '#70b58c', '#a5d956', '#fffdf3'],
      rain: ['#709bbb', '#bfdae3', '#628398', '#52917f', '#77b393', '#e1eef4'],
      dusk: ['#ec8e90', '#ffc376', '#ac7289', '#766b88', '#939b52', '#ffdaab'],
      night: ['#282953', '#494c82', '#343964', '#304b61', '#396266', '#666ba4'],
      snow: ['#93bfda', '#e1f4ff', '#a2bad9', '#87b1b8', '#f6fbff', '#f2fcff'],
    })[weather.value],
)
</script>
<template>
  <svg aria-hidden="true" viewBox="0 0 320 128" shape-rendering="crispEdges">
    <!-- Wallpaper, wainscot and floorboards -->
    <DecorArt :category="0" :variant="decor[0]" width="320" height="70" />
    <path fill="#ba6b42" d="M0 70H320V128H0Z" />
    <path fill="#86472c" d="M0 70H320V73H0ZM0 85H320V90H0Z" />
    <path fill="#eea059" d="M0 72H320V74H0ZM0 85H320V87H0Z" />
    <path
      v-for="i in 20"
      :key="i"
      :transform="'translate(' + (i - 1) * 16 + ' 0)'"
      fill="#dd8850"
      d="M1 76H16V84H1Z"
    />
    <g
      v-for="y in [90, 100, 110, 120]"
      :key="y"
      :transform="'translate(0 ' + y + ')'"
    >
      <path fill="#ecaa6c" d="M0 0H320V9H0Z" />
      <path fill="#ffc985" d="M0 0H320V2H0Z" />
      <g
        v-for="i in 6"
        :key="i"
        :transform="'translate(' + ((i - 2) * 72 + (y % 20) * 3) + ' 0)'"
      >
        <path fill="#c37e48" d="M20 0h1v9h-1Zm4 7h8v1h-8Zm24-3h17v1H48Z" />
        <path fill="#ffca82" d="M27 5h16v1H27Z" />
      </g>
    </g>
    <!-- Mountain view and checked curtains -->
    <path fill="#9b5633" d="M83 3H237V65H83Z" />
    <path fill="#d88a4a" d="M86 5H234V62H86Z" />
    <path :fill="sky[0]" d="M89 8h142v52H89Z" />
    <path :fill="sky[1]" d="M89 27H231V46H89Z" />
    <path
      v-if="weather !== 'rain' && weather !== 'snow'"
      fill="#fff19b"
      d="M171 12h8v2h3v3h2v6h-3v3h-10v-2h-3v-4h-1v-4h2v-2h2Z"
    />
    <path
      :fill="sky[5]"
      d="M103 20h8v-3h5v-4h12v3h4v4h9v4h-38Zm84 4h6v-4h7v-4h10v4h5v4h8v4h-36Z"
    />
    <path
      :fill="sky[2]"
      d="M90 29h14v4h11v4h8v3h11v-4h7v-4h6v-4h7v-4h7v2h5v5h5v5h9v-3h7v-3h9v4h8v4h26v19H90Z"
    />
    <path
      :fill="sky[3]"
      d="M90 36h18v2h10v4h11v3h16v-4h11v-4h18v4h7v4h10v-4h13v-3h26v21H90Z"
    />
    <path
      :fill="sky[4]"
      d="M90 46h24v4h15v3h18v-3h19v-3h21v3h13v-4h30v14H90Z"
    />
    <g v-if="weather === 'night'" fill="#ffefc6">
      <path fill="#282953" d="M174 12h8v3h3v7h-7v-2h-4Z" />
      <path
        d="M103 10h2v2h-2Zm12 15h2v2h-2Zm15-14h2v2h-2Zm20 4h2v2h-2Zm48-4h2v2h-2Zm8 16h2v2h-2Z"
      />
    </g>
    <g v-if="weather === 'rain' || weather === 'snow'" fill="#fff">
      <path
        v-for="i in 24"
        :key="i"
        :transform="
          'translate(' +
          (95 + ((i * 17) % 123)) +
          ' ' +
          (9 + ((i * 13) % 43)) +
          ')'
        "
        :d="weather === 'snow' ? 'M0 0h2v2H0Z' : 'M0 0h1v5H0Z'"
      />
    </g>
    <path fill="#ad6137" d="M157 6h6v55h-6ZM88 33h144v4H88Z" />
    <path fill="#f3af6a" d="M159 6h3v55h-3ZM88 34h144v2H88Z" />
    <path fill="#ffd691" d="M80 60h160v3H80Z" />
    <g
      v-for="side in [1, -1]"
      :key="side"
      :transform="side === -1 ? 'translate(320) scale(-1 1)' : ''"
    >
      <path
        fill="#99503a"
        d="M78 4h36v6h-3v8h-4v8h-3v6h-4v6h-4v6h3v9h3v8h-4v4H75v-5h-3v-8h3V42h3Z"
      />
      <path
        fill="#e86b51"
        d="M80 5h31v5h-3v8h-4v7h-3v6h-4v5h-3v9h3v9h2v6h-6v3H77v-4h-2v-6h2V43h3Z"
      />
      <path
        fill="#ffa16f"
        d="M82 5h4v32h-4Zm9 0h6v13h-2v8h-2v6h-2Zm12 0h4v7h-4ZM81 45h4v14h-6v-7h2Zm7 0h4v7h2v9h-6Z"
      />
      <path
        fill="#ffd89a"
        d="M80 11h27v2H80Zm0 10h23v2H80Zm0 10h16v2H80ZM78 51h18v2H78ZM78 38h19v6H78Z"
      />
      <path fill="#9d4432" d="M72 2h48v3H72Z" />
    </g>
    <!-- Books, clock and little framed print -->
    <g class="books" transform="translate(6 10)">
      <path fill="#995335" d="M0 22h58v6h-5v5h-4v-5H9v5H5v-5H0Z" />
      <path fill="#f29851" d="M0 22h58v3H0Z" />
      <path fill="#bc4c38" d="M5 6h6v16H5Zm11-4h7v20h-7Z" />
      <path
        fill="#548492"
        d="M11 3h5v19h-5Zm14 5h6v4h2v5h2v5h-6v-5h-2v-5h-2Z"
      />
      <path
        fill="#ffd792"
        d="M6 9h4v1H6Zm6 8h3v2h-3ZM17 6h5v1h-5Zm0 2h5v1h-5Z"
      />
      <path fill="#4a8f53" d="M45 15v-5h-6V6h5v2h2V1h4v9h2V6h5v5h-6v5Z" />
      <path fill="#fffef0" d="M40 14h14v3h-2v5H42v-5h-2Z" />
    </g>
    <g class="clock" transform="translate(280 22)">
      <circle r="16" fill="#844537" />
      <circle r="14" fill="#ce7851" />
      <circle r="11" fill="#fffbda" />
      <path fill="#63402c" d="M-1 0v-7h2v6h6v2h-8Z" />
    </g>
    <DecorArt
      class="print"
      :category="3"
      :variant="decor[3]"
      x="246"
      y="38"
      width="32"
      height="30"
    />
    <DecorArt
      :category="1"
      :variant="decor[1]"
      x="34"
      y="84"
      width="250"
      height="40"
    />
    <g class="pillow">
      <path fill="#b45336" d="M3 73h8v-7h37v6h7v9h5v15h-5v5H7v-4H3Z" />
      <path fill="#ff925b" d="M5 74h9v-5h31v6h7v12h5v7h-5v4H8v-5H5Z" />
      <path fill="#ffcd75" d="M9 85h8v-5h23v4h8v5h-6v4H14v-3H9Z" />
    </g>
    <DecorArt
      class="plant"
      :category="2"
      :variant="decor[2]"
      x="276"
      y="38"
      width="42"
      height="62"
    />
  </svg>
</template>
<style scoped>
@container (max-width:540px) {
  .clock {
    display: none;
  }
  .books {
    transform: translate(42px, 11px) scale(0.5);
  }
  .pillow {
    transform: translate(34px, 10px) scale(0.86);
  }
  .plant {
    transform: translateX(-36px);
  }
  .print {
    transform: translate(-1px, -32px);
  }
}
</style>
