<script setup lang="ts">
defineProps<{ item: string }>()
const frames: Record<string, string> = {
  bow: '0 0 32 19',
  scarf: '0 0 34 19',
  flower: '0 0 44 14',
  bird: '0 0 25 21',
  fish: '0 0 32 21',
  chef: '0 0 32 22',
  star: '0 0 22 22',
  post: '0 0 30 25',
  lantern: '0 0 24 31',
  frog: '0 0 32 23',
}
</script>
<template>
  <svg
    :class="item"
    :viewBox="frames[item]"
    shape-rendering="crispEdges"
    aria-hidden="true"
    fill="#452a37"
  >
    <g v-if="item === 'bow'">
      <g
        v-for="side in [1, -1]"
        :key="side"
        :transform="side === -1 ? 'translate(32) scale(-1 1)' : ''"
      >
        <path d="M1 3h2V1h6v2h3v2h4v8h-3v2h-3v2H3v-2H1Z" />
        <path fill="#c02d57" d="M3 4h2V3h3v1h3v2h3v6h-3v1H9v2H4v-2H3Z" />
        <path fill="#ff688a" d="M3 4h5v1h3v2h2v3h-3V9H7v2h2v2H4v-2H3Z" />
        <path fill="#ffcbbb" d="M4 5h4v2H6v2H4Z" />
      </g>
      <path d="M12 5h8v8h-8Z" />
      <path fill="#ffc335" d="M13 6h6v6h-6Z" />
      <path fill="#fff3a6" d="M14 6h3v3h-3Z" />
    </g>
    <g v-else-if="item === 'scarf'">
      <path d="M1 1h7v1h17V0h6v3h2v6h-2v2h2v6h-3v2h-7v-2h-3v-5H7v-1H3V9H1Z" />
      <path
        fill="#ce3435"
        d="M3 3h4v1h19V2h3v2h2v4h-3v2H8V9H5V8H3ZM22 10h6v2h3v4h-7v-1h-2Z"
      />
      <path
        fill="#ff9056"
        d="M4 4h3v5H4Zm7 0h3v6h-3Zm7 0h3v6h-3Zm7 0h3v5h-3Zm-1 7h3v5h-3Z"
      />
      <path
        fill="#ffe089"
        d="M3 5h5v1h16V5h6v2h-5v1H8V7H3Zm20 7h5v1h3v2h-4v-1h-4Z"
      />
      <path fill="#9e2939" d="M8 9h15v1H8Zm20 1h2v1h-2Z" />
    </g>
    <g v-else-if="item === 'flower'">
      <path
        fill="#204b3f"
        d="M0 5h6V2h6v2h5V1h10v3h5V2h6v3h6v5h-4v4h-5v-2h-5V9H14v3H9v2H4v-4H0Z"
      />
      <path
        fill="#80c65b"
        d="M1 6h5v3H3v-1H1Zm9-3h4v4h-4Zm20 0h4v4h-4Zm9 3h4v2h-3v1h-2Z"
      />
      <g
        v-for="(pos, i) in ['5 5', '12 2', '24 2', '31 5', '17 0']"
        :key="pos"
        :transform="'translate(' + pos + ')'"
      >
        <path
          :fill="i % 2 ? '#e08e47' : '#bf4566'"
          d="M0 3h2V1h5v2h2v4H7v2H2V7H0Z"
        />
        <path
          :fill="i % 2 ? '#fffbe6' : '#ff9bb9'"
          d="M1 3h2V1h3v2h2v3H6v2H3V6H1Z"
        />
        <path fill="#ffbf27" d="M3 3h3v3H3Z" />
        <path fill="#fff" d="M2 3h2v1H2Z" />
      </g>
    </g>
    <g v-else-if="item === 'bird'">
      <path
        d="M0 9h3V6h2V3h4V1h6v2h2v2h2v6h3V9h3v6h-3v2h-4v2h-2v2h-2v-2h-4v2H8v-2H6v-2H4v-5H0Z"
      />
      <path fill="#28a0ce" d="M4 9V7h2V5h4V3h4v2h3v8h5v1h-4v2h-3v1H7v-2H6V9Z" />
      <path fill="#7edafa" d="M5 8h2V5h4V4h3v2h2v3H5Z" />
      <path fill="#fff4d9" d="M5 10h7v2h2v3h2v2H8v-1H6v-2H5Z" />
      <path d="M7 6h3v4H7Z" />
      <path fill="#fff" d="M7 6h1v2H7Z" />
      <path fill="#ffb238" d="M1 10h4v2H1Z" />
      <path fill="#f5897a" d="M9 10h3v2H9Z" />
      <path fill="#2374b3" d="M12 11h6v3h-2v2h-3v-2h-1Z" />
    </g>
    <g v-else-if="item === 'fish'">
      <path
        d="M1 0h6v2h18V0h6v5h-4v2h-9v2h3v2h2V9h4v11h-4v-2h-3v2H9v-2H6v-2H4v-3h2v-2h3V9h5V7H5V5H1Z"
      />
      <path fill="#197884" d="M3 1h3v2h20V1h3v3h-4v1H6V4H3Z" />
      <path fill="#ed9626" d="M6 13h3v-2h10v2h4v-2h2v7h-2v-2h-4v2H9v-2H6Z" />
      <path fill="#ffdf4d" d="M7 13h2v-2h8v2h4v2H9v-1H7Zm8-9h2v6h-2Z" />
      <path d="M10 12h2v3h-2Z" />
      <path fill="#fff9c7" d="M14 12h2v2h-2Zm3 2h2v2h-2Z" />
    </g>
    <g v-else-if="item === 'chef'">
      <path d="M1 0h7v2h16V0h7v7h-4v4h-4v3h-3v4h-3v3h-3v-3h-3v-3H8v-4H5V8H1Z" />
      <path
        fill="#a5bada"
        d="M3 2h4v2h18V2h4v4h-4v4h-4v3h-3v3h-2v2h-2v-3h-2v-2h-2V9H7V7H3Z"
      />
      <path fill="#fff9e9" d="M4 3h2v1h20v2h-4v3h-3v3h-2v3h-3v-3h-3V9H8V7H4Z" />
      <path
        fill="#dc4f3e"
        d="M3 2h4v2h18V2h4v3h-4v1H7V5H3Zm9 6h3v1h1V8h3v3h-2v2h-3v-2h-2Z"
      />
    </g>
    <g v-else-if="item === 'star'">
      <path
        d="M9 1h4v3h2v3h6v4h-2v2h-2v4h1v4h-5v-2H9v2H4v-4h1v-4H3v-2H1V7h6V4h2Z"
      />
      <path
        fill="#f39a20"
        d="M10 3h2v3h2v3h5v1h-2v2h-2v4h1v3h-2v-2H8v2H6v-3h1v-4H5v-2H3V9h5V6h2Z"
      />
      <path
        fill="#ffe545"
        d="M10 4h2v3h1v2h5v2h-3v1h-2v3H8v2H7v-5H5v-2H4V9h5V7h1Z"
      />
      <path fill="#fff" d="M8 9h2v2H8Zm2-2h2v2h-2Z" />
    </g>
    <g v-else-if="item === 'lantern'">
      <path d="M7 1h3v2h4V1h4v8h3v3h2v9h-3v3h-5v4H9v-4H4v-3H1v-9h2V9h3V1Z" />
      <path
        fill="#f06443"
        d="M7 9h11v2h2v3h1v6h-3v2H6v-2H3v-6h2v-3h2ZM11 26h2v4h-2Z"
      />
      <path fill="#ffb043" d="M7 10h10v2h2v7h-3v2H8v-2H5v-7h2ZM9 23h6v2H9Z" />
      <path
        fill="#fff5c3"
        d="M7 3h2v2h2v5h2V5h2V3h2v7h-1v2h2v6h-2v2H8v-2H6v-6h2v-2H7Z"
      />
      <path d="M8 13h2v2H8Zm6 0h2v2h-2Z" />
      <path fill="#ec5754" d="M11 16h2v2h-2Zm-4-1h2v2H7Zm8 0h2v2h-2Z" />
    </g>
    <g v-else-if="item === 'frog'">
      <path d="M1 10h3V5h2V2h7v2h6V2h7v3h2v5h3v7h-3v3h-5v2H9v-2H4v-3H1Z" />
      <path
        fill="#40a356"
        d="M3 11h3V6h2V4h4v2h8V4h4v2h2v5h3v5h-3v2h-4v2H10v-2H6v-2H3Z"
      />
      <path fill="#a0e345" d="M4 11h2V6h2V4h4v2h8V4h4v2h2v5h2v4h-3v2H7v-2H4Z" />
      <path fill="#fff5c3" d="M8 16h4v-2h8v2h4v2h-3v2H11v-2H8Z" />
      <path fill="#fff" d="M7 6h5v5H7Zm13 0h5v5h-5Z" />
      <path d="M9 7h3v4H9Zm11 0h3v4h-3ZM12 12h2v1h4v-1h2v2h-2v1h-4v-1h-2Z" />
      <path fill="#ff8d8a" d="M6 12h4v2H6Zm16 0h4v2h-4Z" />
      <path fill="#e1ff80" d="M13 7h4v2h-4Z" />
    </g>
    <g v-else-if="item === 'post'">
      <path d="M1 1h6v3h4v2h4v3h13v2h2v12h-2v2H9v-2H7V11h2V9H5V6H1Z" />
      <path fill="#99512b" d="M2 2h4v3h4v2h4v2h-4V8H6V5H2Zm7 10h19v10H9Z" />
      <path fill="#e88e38" d="M10 11h17v6H10Zm1 8h15v4H11Z" />
      <path fill="#fff3c8" d="M12 9h13v8H12Z" />
      <path
        fill="#dc623f"
        d="M12 9h2v1h2v1h5v-1h2V9h2v2h-2v1h-2v2h-5v-2h-2v-1h-2Z"
      />
      <path fill="#ffcb42" d="M17 17h4v4h-4Z" />
    </g>
  </svg>
</template>
<style scoped>
.worn {
  position: absolute;
  pointer-events: none;
  width: 43%;
  left: 17%;
  top: 41%;
  filter: drop-shadow(0 1px #45263855);
}
.worn.dog {
  left: 21%;
  top: 64%;
}
.worn.scarf,
.worn.chef {
  width: 50%;
  left: 14%;
}
.worn.scarf.dog,
.worn.chef.dog {
  width: 51%;
  left: 17%;
}
.worn.flower {
  width: 65%;
  left: 6%;
  top: -1%;
}
.worn.flower.dog {
  width: 69%;
  left: 9%;
  top: 12%;
}
.worn.flower.hatted {
  top: -11%;
  transform: rotate(-8deg);
}
.worn.flower.dog.hatted {
  top: -2%;
}
.worn.star {
  left: 9%;
  top: 5%;
  width: 22%;
  transform: rotate(-14deg);
}
.worn.star.dog {
  left: 11%;
  top: 17%;
}
.worn.frog {
  width: 35%;
  left: 4%;
  top: -1%;
  transform: rotate(-12deg);
}
.worn.frog.dog {
  left: 10%;
  top: 8%;
}
.worn.frog.hatted {
  top: -6%;
}
.worn.bird {
  width: 32%;
  left: 69%;
  top: 46%;
}
.worn.bird.dog {
  width: 30%;
  left: 72%;
  top: 32%;
}
.worn.lantern {
  width: 31%;
  left: 67%;
  top: 42%;
  filter: drop-shadow(0 1px 5px #ffe699bb);
}
.worn.lantern.dog {
  top: 36%;
  left: 72%;
}
.worn.post {
  width: 43%;
  left: 35%;
  top: 51%;
}
.worn.post.dog {
  width: 37%;
  left: 46%;
  top: 69%;
}
</style>
