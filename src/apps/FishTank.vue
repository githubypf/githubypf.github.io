<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue'
import {
  Fish,
  Sun,
  MoonStar,
  Waves,
  CircleDot,
  Check,
  Minimize2,
  Maximize2,
} from 'lucide-vue-next'
import Aquarium from '../outing/Aquarium.vue'
import FishArt from '../outing/FishArt.vue'
import {
  trip,
  fish,
  goOut,
  requestedSpot,
  fedFish,
  flipFish,
  setReef,
  transient,
} from '../outing/trip'
import { mobile, windows, resize } from '../system'

defineProps<{ active: boolean }>()
const tank = ref<InstanceType<typeof Aquarium>>()
const themes = [
  { title: '晴湾', icon: Sun },
  { title: '深蓝', icon: MoonStar },
  { title: '珊瑚', icon: Waves },
]
const shoal = computed(() =>
  fish.map((_, idx) =>
    idx === 0 ? 2 : Math.min(idx === 5 ? 1 : 2, trip.catches[idx]),
  ),
)
const visitors = computed(() =>
  shoal.value.flatMap((size, idx) =>
    trip.restingFish[idx] ? [] : Array(size).fill(idx),
  ),
)
const meals = computed(() => trip.meals.reduce((a, b) => a + b, 0))
const note = ref('')
let timer: number
function hint(s: string) {
  clearTimeout(timer)
  note.value = s
  timer = window.setTimeout(() => (note.value = ''), 2350)
}
function serve(idx: number) {
  fedFish(idx)
  hint(fish[idx].name + ' 吃到啦！')
}
function select(idx: number) {
  if (!shoal.value[idx]) {
    requestedSpot.value = Math.floor(idx / 2)
    goOut('lake')
    return
  }
  flipFish(idx)
  hint(fish[idx].name + (trip.restingFish[idx] ? ' 在休息' : ' 回到鱼缸了'))
}
onUnmounted(() => clearTimeout(timer))
const restore = ref<{
  x: number
  y: number
  w: number
  h: number
  max: boolean
}>()
const mini = computed(
  () => !!restore.value && !mobile.value && !windows.aquarium?.max,
)
function toggleSize() {
  const win = windows.aquarium
  if (!win) return
  if (restore.value) {
    Object.assign(win, restore.value)
    restore.value = undefined
  } else {
    const { x, y, w, h, max } = win
    restore.value = { x, y, w, h, max }
    Object.assign(win, {
      w: 380,
      h: 274,
      x: innerWidth - 398,
      y: Math.max(46, innerHeight - 370),
      max: false,
    })
  }
  resize()
}
</script>
<template>
  <div class="fish-room" :class="{ mini }">
    <div class="inner">
      <header>
        <div class="themes">
          <button
            v-for="(t, i) in themes"
            :key="i"
            :aria-pressed="trip.tankTheme === i"
            :title="t.title"
            :aria-label="t.title"
            @click="setReef(i)"
          >
            <component :is="t.icon" :size="17" /><span>{{ t.title }}</span>
          </button>
        </div>
        <button v-if="!mobile" class="smaller" @click="toggleSize">
          <component :is="restore ? Maximize2 : Minimize2" :size="16" />{{
            restore ? '还原' : '迷你'
          }}
        </button>
        <button v-if="!mini" class="go" @click="goOut('lake')">
          <Fish :size="17" />去钓鱼
        </button>
      </header>
      <div class="glass">
        <Aquarium
          ref="tank"
          :active="active || (mini && !windows.aquarium?.hidden)"
          :theme="trip.tankTheme"
          :visitors="visitors"
          @fed="serve"
        />
        <span class="bubble" v-if="!visitors.length || (mini && note)">{{
          visitors.length ? note : '鱼儿都在休息'
        }}</span>
      </div>
      <template v-if="!mini">
        <div class="actions">
          <div>
            <b role="status">{{ note || '点水面撒鱼食，看看谁先游过来。' }}</b>
            <small>缸里 {{ visitors.length }} 条 · 已喂 {{ meals }} 口</small>
          </div>
          <button
            class="feed"
            :disabled="!visitors.length"
            @click="tank?.feed()"
          >
            <CircleDot :size="16" />投喂
          </button>
        </div>
        <div class="stock">
          <button
            v-for="(f, i) in fish"
            :key="i"
            :class="{ waiting: !shoal[i] }"
            :aria-pressed="shoal[i] ? !trip.restingFish[i] : undefined"
            @click="select(i)"
          >
            <Check v-if="shoal[i] && !trip.restingFish[i]" :size="14" />
            <FishArt :index="i" />
            <b>{{ f.name }}</b>
            <small>{{
              !shoal[i]
                ? ['浅滩', '水草', '深水'][Math.floor(i / 2)] + '去钓'
                : trip.restingFish[i]
                  ? '放回缸里'
                  : shoal[i] + ' 条 · ' + trip.meals[i] + ' 口'
            }}</small>
          </button>
        </div>
        <p>
          {{
            transient
              ? '无法保存水族箱，请检查浏览器存储。'
              : '开缸送两条银条鱼。湖边钓到新鱼会自动入住，点卡片可以让它们休息。'
          }}
        </p>
      </template>
    </div>
  </div>
</template>
<style scoped>
.fish-room {
  min-height: 100%;
  padding: 8px clamp(10px, 2.1cqw, 18px);
  background: #effaff;
  color: #213a50;
  user-select: none;
  touch-action: manipulation;
}
.inner {
  max-width: 820px;
  margin: auto;
}
header,
.themes,
.actions {
  display: flex;
  align-items: center;
  gap: 7px;
}
header {
  margin-bottom: 12px;
}
button {
  border: 1.5px solid #2f4259;
  border-radius: 9px;
  font-weight: bold;
  font-size: 14px;
  background: white;
  padding: 7px 10px;
  box-shadow: 0 2px #2f4259;
}
button:hover {
  background: #ffedaf;
}
button[aria-pressed='true'] {
  background: #ace7fe;
}
.themes {
  margin-right: auto;
}
.go {
  background: #c9efbc;
}
.glass {
  position: relative;
  overflow: hidden;
  border: 2px solid #263549;
  border-radius: 15px;
  box-shadow: 0 3px #263549;
  background: #243d64;
}
.glass .bubble {
  position: absolute;
  top: 15px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  background: #193146b0;
  border-radius: 12px;
  padding: 4px 12px;
  pointer-events: none;
  white-space: nowrap;
  font-size: 13px;
}
.actions {
  margin: 14px 0 11px;
  justify-content: space-between;
  font-size: 15px;
}
.actions small {
  display: block;
  color: #475e70;
  margin-top: 3px;
}
.feed {
  background: #ffdc91;
  flex-shrink: 0;
  min-height: 40px;
  padding-inline: 22px;
}
.stock {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 7px;
}
.stock button {
  border: 1px solid #94abbc;
  position: relative;
  box-shadow: none;
  padding: 6px 1px;
  flex-direction: column;
  gap: 1px;
  font-size: 13px;
}
.stock button[aria-pressed='true'] {
  background: #d7f6f5;
  border-color: #22878e;
}
.stock button:hover {
  border-color: #376185;
}
.stock button svg:first-child:not(:last-of-type) {
  position: absolute;
  right: 4px;
  top: 5px;
  color: #1b7772;
}
.stock button svg:last-of-type {
  width: 53px;
  height: 33px;
}
.stock small {
  font-weight: normal;
  font-size: 12px;
}
.waiting svg {
  filter: brightness(0.45) grayscale(0.85);
  opacity: 0.5;
}
p {
  font-size: 13px;
  margin: 10px 0 0;
  color: #46596b;
}
.mini {
  padding: 8px;
}
.mini header {
  margin-bottom: 8px;
}
.mini button {
  font-size: 12px;
  padding: 4px 7px;
}
@container (max-width:610px) {
  .stock {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .actions {
    font-size: 13px;
  }
  .feed {
    padding-inline: 10px;
  }
  .smaller,
  .themes button,
  .go {
    font-size: 13px;
    padding: 7px;
    gap: 3px;
  }
}
@container (max-width:420px) {
  .themes span {
    display: none;
  }
  .themes button {
    padding: 8px 11px;
  }
  .mini .themes span {
    display: inline;
  }
  .mini .themes button {
    padding: 4px 6px;
  }
}
</style>
