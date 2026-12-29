<script setup lang="ts">
defineProps<{ roast: boolean; toasted: number; light: number }>()
const trees = [
  [2, 99, 1.35],
  [13, 86, 1.05],
  [21, 88, 0.78],
  [35, 80, 0.62],
  [44, 85, 0.48],
  [55, 78, 0.4],
  [88, 86, 0.75],
  [95, 86, 0.55],
  [108, 85, 0.63],
  [119, 87, 0.43],
  [254, 87, 0.48],
  [265, 83, 0.7],
  [274, 85, 0.55],
  [289, 88, 0.98],
  [302, 95, 1.15],
  [319, 100, 1.55],
]
</script>
<template>
  <svg viewBox="0 0 320 140" shape-rendering="crispEdges" aria-hidden="true">
    <defs>
      <g id="camp-pine">
        <path
          fill="#101c37"
          d="M-2 0v-8h-12v-2h3v-4h3v-4h-5v-2h3v-3h3v-4h2v-3h-5v-2h3v-4h3v-4h2v-5h1v-5h2v5h1v5h2v4h3v4h3v2H5v3h2v4h3v3h3v2H8v4h3v4h3v2H2v8Z"
        />
        <path
          fill="#24405a"
          d="M0-46h2v6h2v4h3v4h3v2H4v-3H2v-5H0Zm3 17h2v2h2v4h3v3h3v2H8v-2H5v-4H3Zm2 12h3v3h3v4h3v2H9v-2H6v-4H5Z"
        />
      </g>
      <path id="camp-star" d="M-1-3h2v2h2v2H1v2h-2V1h-2v-2h2Z" />
    </defs>
    <path fill="#131b44" d="M0 0h320v140H0Z" />
    <path fill="#23285d" d="M0 17h320v56H0Z" />
    <path fill="#37367a" d="M0 32h320v42H0Z" />
    <path fill="#635293" d="M0 45h320v30H0Z" />
    <path fill="#9875a8" d="M0 55h320v20H0Z" />
    <path fill="#eca3a4" d="M0 64h320v13H0Z" />
    <g
      v-for="i in 126"
      :key="i"
      :transform="
        'translate(' + ((i * 137) % 320) + ' ' + ((i * i * 13) % 59) + ')'
      "
    >
      <path :fill="i % 3 === 0 ? '#ffe9bd' : '#b0baed'" d="M0 0h1v1H0Z" />
    </g>
    <g class="sparkle" fill="#ffffdd">
      <use
        v-for="p in [
          '26 13',
          '67 30',
          '104 9',
          '171 23',
          '222 11',
          '293 17',
          '190 46',
          '134 41',
        ]"
        :key="p"
        :transform="'translate(' + p + ')'"
        href="#camp-star"
      />
    </g>
    <path
      fill="#fff5c3"
      d="M252 9h12v2h4v3h3v4h2v11h-2v4h-3v3h-5v2h-11v-2h-4v-3h-3v-4h-2V18h2v-4h3v-3h4Z"
    />
    <path
      fill="#ffda99"
      d="M247 20h3v6h2v4h6v3h6v-3h5v-4h2v4h-2v3h-4v2h-13v-2h-3v-4h-2Z"
    />
    <path
      fill="#8985c2"
      d="M258 39h12v-3h14v2h10v3h-36ZM10 45h6v-2h15v-3h17v4h9v3H10Z"
    />
    <path
      fill="#4a4885"
      d="M0 62l23-15 17 10 14-9 31 16 24-20 23 14 18-11 13 10 17-11 21 17 27-16 29 18 23-22 19 14 21-14v38H0Z"
    />
    <path
      fill="#393669"
      d="M107 46l-17 20h30l-9-5 5-1-5-3ZM180 46l-12 16 23 3-9-13ZM280 43l-8 22h21Z"
    />
    <path
      fill="#c6b6d6"
      d="M96 55l13-11 13 8-10-2 2 4-6-4-7 6 1-3ZM170 54l10-8 11 9-9-4-2 3-4-3Z"
    />
    <path
      fill="#232654"
      d="M0 47l65 19 8-6 28 12 23-14 40 14 21-11 12 4 17-8 16 9 10-4 10 3 21-12 49 12v15H0Z"
    />
    <path fill="#151f40" d="M0 77h320v30H0Z" />
    <path fill="#685696" d="M75 73h231v23H75Z" />
    <path fill="#414784" d="M75 78h210v16H75Z" />
    <path
      fill="#efb6b1"
      class="shimmer"
      d="M230 74h26v1h-26Zm4 3h14v1h-14Zm-4 3h12v1h-12Zm-12 3h19v1h-19Zm-10 4h16v1h-16Z"
    />
    <path
      fill="#9388c9"
      d="M116 75h26v1h-26Zm17 4h17v1h-17Zm42-4h14v1h-14Zm15 6h13v1h-13Zm-31 6h31v1h-31Z"
    />
    <path fill="#2a3a50" d="M0 74h66v4h47v6h23v5h78v-4h27v-4h28v-6h51v65H0Z" />
    <use
      v-for="([x, y, s], i) in trees"
      :key="i"
      href="#camp-pine"
      :transform="'translate(' + x + ' ' + y + ') scale(' + s + ')'"
    />
    <path
      fill="#264950"
      d="M0 98h24v-6h109v2h58v-4h31v2h23v-6h32v3h21v7h22v44H0Z"
    />
    <g
      v-for="i in 48"
      :key="i"
      :transform="
        'translate(' + ((i * 79) % 320) + ' ' + (95 + ((i * 13) % 45)) + ')'
      "
    >
      <path fill="#386259" d="M0 0h3v-3h1v3h3v1H0Z" />
    </g>
    <path
      fill="#51404d"
      d="M98 109h28v-7h27v-6h42v3h27v5h19v6h19v8h-26v6h-24v5h-71v-4h-24v-7H98Z"
    />
    <path
      fill="#864b44"
      d="M122 114h14v-7h19v-5h36v2h22v4h15v8h-17v6h-57v-3h-24Z"
    />
    <path fill="#c3663f" d="M152 114h6v-6h44v2h12v5h-11v4h-39v-2h-12Z" />
    <!-- Tent flaps, lantern and a string of lights. -->
    <path fill="#182438" d="M12 114l35-55h47l31 54h-8v4H14Z" />
    <path fill="#df722d" d="M18 111l31-49h42l28 49Z" />
    <path fill="#f3ae3c" d="M18 111l31-49h42l-29 49Z" />
    <path fill="#fdd163" d="M26 101l23-39h42l-3 5H50Z" />
    <path fill="#ffe189" d="M64 111l27-46 26 46Z" />
    <path fill="#8f4132" d="M73 110l18-37 18 37Z" />
    <path fill="#302437" d="M81 109l10-36 13 36Z" />
    <path
      fill="#ff9b33"
      d="M63 109l28-44-13 34-3-1-5 12Zm28-44 27 44h-5l-7-13h-3Z"
    />
    <path
      fill="#4d3745"
      d="M18 105h39v2H18Zm74-46h2l32 48h-2Zm-46 0h2L12 109h-2Z"
    />
    <path fill="#fff1a7" d="M71 79h4v2h-4Zm-25 9h4v2h-4Z" />
    <path
      fill="none"
      stroke="#111731"
      stroke-width="1.5"
      d="M0 41l20 12 20 7 28 4 26-4 16 11 23 5 26-10"
    />
    <g
      v-for="pos in [
        '9 46',
        '24 55',
        '40 60',
        '57 63',
        '74 63',
        '89 61',
        '103 66',
        '117 73',
        '134 76',
        '149 70',
      ]"
      :key="pos"
      :transform="'translate(' + pos + ')'"
    >
      <path fill="#ff883c" d="M-2 1h4v5h-4Z" />
      <path fill="#fff5ac" d="M-1 1h2v4h-2Z" />
    </g>
    <path fill="#251d2c" d="M158 65h2v29h-2ZM247 91h12v3h2v16h-16V94h2Z" />
    <path fill="#579794" d="M247 96h12v11h-12Z" />
    <rect
      x="247"
      :y="107 - light * 2"
      width="12"
      :height="light * 2"
      fill="#f1ff80"
    />
    <path
      v-if="light === 5"
      fill="#f7ffa4"
      d="M240 98h3v2h-3Zm24 1h3v2h-3Zm-24-9h2v2h-2Zm22-4h2v3h-2Zm-10-4h2v5h-2Z"
    />
    <path fill="#fffaba" d="M249 97h2v6h-2Z" />
    <path fill="#bd7939" d="M248 91h10v2h-10Z" />
    <!-- Campfire at the water's edge. -->
    <path
      fill="#492634"
      d="M163 110h5v-3l29 6v6h-4l-29-6Zm29-3h6v5l-29 8h-5v-5Z"
    />
    <path fill="#98432a" d="M165 111l29 6v-3l-29-6ZM168 115l28-7v3l-28 7Z" />
    <g class="flame">
      <path
        fill="#e84529"
        d="M169 110v-13l4 4 2-12 3 3 3-12 6 16 2-3 4 11v6l-7 3h-12Z"
      />
      <path
        fill="#ff9e2f"
        d="M172 109v-6l3 2 2-9 2 2 2-10 4 13 3-3 2 10-4 3h-12Z"
      />
      <path fill="#fff291" d="M176 111l1-8 2 3 2-8 2 8 2-3 1 7-3 2h-5Z" />
    </g>
    <path
      class="sparks"
      fill="#ffdf6e"
      d="M174 81h2v2h-2Zm12 3h2v2h-2Zm-6-12h1v2h-1Z"
    />
    <g v-if="roast">
      <path fill="#4b2430" d="M181 74l50 18-2 5-50-19Z" />
      <path fill="#f9b555" d="M181 76l48 17-1 2-47-18Z" />
      <path fill="#693b35" d="M173 69h3v-2h10v2h3v12h-2v2h-12v-2h-2Z" />
      <path
        :fill="['#fff6d8', '#ffca74', '#d78334'][toasted]"
        d="M175 70h2v-1h8v2h2v9h-2v1h-8v-2h-2Z"
      />
      <path fill="#ffffde" d="M177 71h5v2h-3v3h-2Z" />
    </g>
    <path
      fill="#15293d"
      d="M0 119h11v4h12v-3h11v7h29v6h18v7H0Zm237 21v-7h24v-6h16v-7h17v-6h10v5h16v21Z"
    />
  </svg>
</template>
<style scoped>
svg {
  display: block;
  width: 100%;
}
.flame {
  transform-origin: 180px 111px;
  animation: dance 0.57s steps(3) infinite alternate;
}
.shimmer {
  animation: water 2s steps(4) infinite alternate;
}
.sparkle {
  animation: glow 2s ease-in-out infinite alternate;
}
.sparks {
  animation: rise 1.5s steps(6) infinite;
}
@keyframes dance {
  to {
    transform: scale(0.88, 0.77) skewX(5deg);
  }
}
@keyframes water {
  to {
    transform: translateX(-6px);
  }
}
@keyframes glow {
  to {
    opacity: 0.42;
  }
}
@keyframes rise {
  to {
    opacity: 0;
    transform: translate(6px, -18px);
  }
}
</style>
