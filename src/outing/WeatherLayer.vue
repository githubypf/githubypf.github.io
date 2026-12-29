<script setup lang="ts">
import { weather } from './weather'
defineProps<{ active: boolean }>()
const flakes = Array.from({ length: 66 }, (_, i) => ({
  left: ((i * 43.771) % 104) + '%',
  top: ((i * 23.827) % 104) + '%',
  animationDelay: -((i * 2.7) % 9) + 's',
  '--speed': 0.72 + ((i * 13) % 9) * 0.09,
}))
</script>
<template>
  <div
    v-if="weather === 'snow' || weather === 'rain' || weather === 'night'"
    class="layer"
    aria-hidden="true"
    :class="[weather, { paused: !active }]"
  >
    <i v-for="(style, i) in flakes" :style="style" :key="i"></i>
  </div>
</template>
<style scoped>
.layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
i {
  position: absolute;
  display: block;
  background: #fff;
}
.snow i {
  width: 4px;
  height: 4px;
  opacity: 0.85;
  box-shadow: -2px 0 #fff6;
  animation: fall calc(4.5s * var(--speed)) linear infinite;
}
.rain i {
  width: 1.6px;
  height: 11px;
  opacity: 0.55;
  animation: fall calc(0.73s * var(--speed)) linear infinite;
}
.night i {
  width: 3px;
  height: 3px;
  opacity: 0.75;
  background: #ffed93;
  box-shadow: 0 0 6px 2px #ffcf52;
  animation: blink calc(3.2s * var(--speed)) ease-in-out infinite alternate;
}
.night i:nth-child(even) {
  display: none;
}
.paused i {
  animation-play-state: paused;
}
@keyframes fall {
  from {
    top: -8%;
    transform: translateX(12px) rotate(10deg);
  }
  to {
    top: 102%;
    transform: translateX(-22px) rotate(10deg);
  }
}
@keyframes blink {
  0%,
  35% {
    opacity: 0;
  }
  100% {
    opacity: 1;
    transform: translate(6px, -7px);
  }
}
</style>
