<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { ArrowRight, BookOpen, MapPin, Mail, MailOpen } from 'lucide-vue-next'
import { paintIsland, sites } from './island'
import Feathers from './birds/Feathers.vue'
import {
  place,
  buddyName,
  collected,
  total,
  trip,
  secondsLeft,
  mailReady,
} from './trip'
import { weather } from './weather'
import Buddy from './Buddy.vue'
import SkyMenu from './SkyMenu.vue'
import WeatherLayer from './WeatherLayer.vue'

const props = defineProps<{ active: boolean }>()
const canvas = ref<HTMLCanvasElement>()
let lastPaint = ''
function paint() {
  const el = canvas.value
  if (!el || !el.clientWidth) return
  const portrait = el.clientWidth < 480
  const key = String(portrait) + (weather.value === 'snow')
  if (key === lastPaint) return
  lastPaint = key
  el.width = portrait ? 226 : 344
  el.height = portrait ? 218 : 166
  paintIsland(el, weather.value === 'snow')
}
const observer = new ResizeObserver(paint)
onMounted(() => observer.observe(canvas.value!))
onUnmounted(() => observer.disconnect())
watch([weather, () => props.active], paint, { flush: 'post' })
</script>
<template>
  <div class="island">
    <div class="intro">
      <h2><MapPin :size="19" />山湖岛</h2>
      <span>点地图出发</span>
      <button
        class="mailbox"
        :class="{ ready: mailReady }"
        @click="place = 'mail'"
      >
        <MailOpen v-if="mailReady" :size="17" /><Mail v-else :size="17" />
        {{
          mailReady
            ? '拆来信'
            : trip.envelope
              ? '来信 ' + secondsLeft + 's'
              : '旅行邮局'
        }}
      </button>
      <SkyMenu />
    </div>
    <div class="world" :class="[weather, { paused: !active }]">
      <canvas ref="canvas" aria-hidden="true"></canvas>
      <i class="light" aria-hidden="true"></i>
      <i class="fire" aria-hidden="true"></i>
      <i class="lantern" aria-hidden="true"></i>
      <WeatherLayer :active="active" />
      <Buddy class="guide" />
      <button class="birdpath" data-site="birds" @click="place = 'birds'">
        <Feathers :i="4" />观鸟小径
      </button>
      <button
        v-for="spot in sites"
        :key="spot.id"
        :data-site="spot.id"
        :style="{ left: 100 * spot.x + '%', top: 100 * spot.y + '%' }"
        @click="place = spot.id"
      >
        <strong>{{ spot.name }}</strong>
      </button>
    </div>
    <div class="summary">
      <div>
        <b>{{ buddyName }}想和你出去走走</b>
        <small>{{
          {
            clear: '阳光正好，去浅滩等一条锦鲤吧。',
            rain: '下起小雨了，湖里的鱼咬钩更快。',
            night: '今晚湖边更容易遇见星夜鳟。',
            snow: '窗外下雪啦，回小屋挑块新地毯吧。',
            dusk: '去灯塔下打水漂，看看谁跳得更远。',
          }[weather]
        }}</small>
      </div>
      <button @click="place = 'album'">
        <BookOpen :size="17" />{{ collected }} / {{ total }}
        <ArrowRight :size="15" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.intro,
.summary,
h2 {
  display: flex;
  align-items: center;
  gap: 8px;
}
h2 {
  font-size: 17px;
  margin: 0;
  gap: 4px;
}
.intro span {
  font-size: 13px;
  color: #686459;
}
.intro {
  margin-bottom: 10px;
}
.mailbox {
  background: #ffdfca;
  color: #84422d;
  border: 1.5px solid currentColor;
  font-size: 13px;
  font-weight: bold;
  padding: 6px 8px;
  border-radius: 9px;
  white-space: nowrap;
}
.mailbox:hover {
  background: #ffcd9e;
}
.mailbox.ready {
  background: #b73634;
  color: white;
}
@container (max-width:470px) {
  .intro span {
    display: none;
  }
  .intro h2 {
    font-size: 15px;
  }
  .intro {
    gap: 5px;
  }
  .mailbox {
    padding-inline: 6px;
  }
}
.intro .mailbox,
.summary button {
  margin-left: auto;
}
.world {
  position: relative;
  border: 2px solid #293447;
  border-radius: 14px;
  box-shadow: 0 3px #293447;
  overflow: hidden;
  isolation: isolate;
  background: #279ccc;
}
canvas {
  display: block;
  width: 100%;
  aspect-ratio: 344/166;
  image-rendering: pixelated;
}
.rain canvas {
  filter: brightness(0.86) saturate(0.8);
}
.dusk canvas {
  filter: sepia(0.4) saturate(1.42) hue-rotate(-25deg);
}
.night canvas {
  filter: brightness(0.6) saturate(0.81);
}
.night:after,
.dusk:after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(#34297a77, #27226633);
  z-index: 0;
}
.dusk:after {
  background: linear-gradient(15deg, #f5705321, #fe783633);
}
.world button {
  position: absolute;
  width: 27%;
  height: 43%;
  transform: translate(-50%, -55%);
  z-index: 2;
  font-size: clamp(12px, 2.4cqw, 15px);
}
.world .birdpath {
  z-index: 3;
  left: 56%;
  top: 51.5%;
  width: auto;
  height: auto;
  min-height: 34px;
  padding: 2px 9px 2px 4px;
  border: 2px solid #293447;
  border-radius: 9px;
  background: #e6ffcb;
  box-shadow: 0 2px #293447;
  font-weight: bold;
  gap: 4px;
  white-space: nowrap;
}
.birdpath :deep(svg) {
  width: 29px;
  height: 25px;
}
.birdpath:is(:hover, :focus-visible) {
  background: #ffe78d;
}
@container (max-width:620px) {
  .world .birdpath {
    left: 60%;
    padding: 1px 5px;
    gap: 1px;
    min-height: 29px;
  }
  .birdpath :deep(svg) {
    width: 20px;
    height: 20px;
  }
}
strong {
  position: absolute;
  top: 66%;
  white-space: nowrap;
  padding: 5px 10px;
  background: #fffdec;
  border: 2px solid #2c3548;
  box-shadow: 0 2px #293447;
  border-radius: 9px;
  transition: transform 0.16s;
}
.world button:hover strong,
.world button:focus-visible strong {
  background: #ffe78d;
  transform: translateY(-3px);
}
.world button:active strong {
  transform: translateY(2px);
}
.guide {
  position: absolute;
  left: 35.8%;
  top: 44%;
  width: 7%;
  filter: drop-shadow(0 3px #18264666);
  z-index: 1;
}
.world > i {
  position: absolute;
  pointer-events: none;
  z-index: 1;
}
.night .light {
  left: 20.8%;
  top: 69%;
  width: 2%;
  height: 2%;
  background: #ffe593;
  box-shadow: 0 0 15px 7px #ffae31a6;
}
.fire {
  left: 54%;
  top: 21%;
  height: 2%;
  width: 1%;
  background: #ffdf70;
  box-shadow: 0 0 9px 5px #ff9834c9;
  animation: glow 1s ease-in-out infinite alternate;
}
.lantern {
  left: 81%;
  top: 55%;
  box-shadow: 0 0 14px 6px #fff68d;
  animation: glow 2s infinite alternate;
}
.paused i {
  animation-play-state: paused;
}
@keyframes glow {
  from {
    opacity: 0.33;
  }
  to {
    opacity: 1;
    transform: translateY(-1px);
  }
}
.summary {
  margin-top: 16px;
  font-size: 15px;
}
.summary small {
  margin-top: 3px;
  display: block;
  font-size: 13px;
  color: #565866;
}
.summary button {
  background: #eee5ff;
  color: #4a3971;
  flex-shrink: 0;
  border: 1px solid #996cc6;
  padding: 8px;
  border-radius: 9px;
  font-weight: bold;
  font-size: 14px;
}
@container (max-width:520px) {
  canvas {
    aspect-ratio: 226/218;
  }
  .guide {
    width: 11%;
    left: 33.8%;
    top: 43%;
  }
  .lantern {
    top: 60%;
  }
  .fire {
    top: 22%;
    left: 56%;
  }
  .summary {
    font-size: 13px;
    align-items: flex-start;
  }
  .summary small {
    font-size: 12px;
  }
  .summary button {
    font-size: 12px;
    gap: 3px;
    padding: 8px 5px;
  }
  strong {
    padding: 5px 6px;
  }
}
</style>
