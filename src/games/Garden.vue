<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  Coins,
  Droplets,
  Flower2,
  LockKeyhole,
  Plus,
  ShoppingBasket,
  Sprout as Leaf,
} from 'lucide-vue-next'
import Meadow from './Meadow.vue'
import Sprout from './Sprout.vue'
import Nursery from './flowers/Nursery.vue'
import {
  butterflies,
  butterflyCount,
  nursery,
  showFlowers,
} from './flowers/garden'
import { discover, reportGarden } from '../adventure'
import {
  expansion,
  harvest,
  load,
  orders,
  plant,
  saveKey,
  seeds,
  start,
  type Plot,
} from './garden'

const props = defineProps<{ active: boolean }>()
const now = ref(Date.now())
const garden = ref(start(now.value))
const selected = ref(0)
const notice = ref('')
const warning = ref('')
const order = computed(() => orders[garden.value.ordersDone % orders.length])
const ripe = computed(
  () => garden.value.plots.filter((p) => p && p.ready <= now.value).length,
)
const arrived = computed(
  () =>
    nursery.pots.filter((p) => p && !p.recorded && p.ready <= now.value).length,
)
const tiles = computed(() =>
  garden.value.plots.map((plot) => {
    if (!plot) return null
    const seed = seeds[plot.seed]
    const left = Math.max(0, Math.ceil((plot.ready - now.value) / 1000))
    const stage =
      left === 0 ? 'ripe' : left > seed.seconds * 0.55 ? 'early' : 'late'
    return { ...plot, name: seed.name, stage, left }
  }),
)
let tick: number
let dismiss: number
function sync(event: StorageEvent) {
  if (event.key === saveKey && event.newValue) read(event.newValue)
}
function read(raw: string) {
  try {
    garden.value = load(raw)
  } catch {
    warning.value = '存档异常，暂时只在本页游玩。'
  }
}
onMounted(() => {
  try {
    const raw = localStorage.getItem(saveKey)
    if (raw) read(raw)
    else save()
  } catch {
    warning.value = '浏览器无法读取存档，进度仅在本页有效。'
  }
  window.addEventListener('storage', sync)
  tick = window.setInterval(() => {
    if (props.active && !document.hidden) now.value = Date.now()
  }, 500)
})
onUnmounted(() => {
  window.removeEventListener('storage', sync)
  clearInterval(tick)
  clearTimeout(dismiss)
})
function save() {
  reportGarden(garden.value)
  if (warning.value) return
  try {
    localStorage.setItem(saveKey, JSON.stringify(garden.value))
  } catch {
    warning.value = '浏览器无法保存，进度仅在本页有效。'
  }
}
function say(text: string) {
  notice.value = text
  clearTimeout(dismiss)
  dismiss = window.setTimeout(() => (notice.value = ''), 2600)
}
function duration(s: number) {
  return s < 60
    ? s + '秒'
    : Math.floor(s / 60) + '分' + (s % 60 ? (s % 60) + '秒' : '')
}
function choose(i: number) {
  selected.value = i
  const seed = seeds[i]
  say(seed.name + ' · 点空地播种，收获可卖 ' + seed.value + ' 金币')
}
function collect(index?: number) {
  const g = garden.value
  const before = g.ordersDone
  now.value = Date.now()
  let gain = 0
  for (let i = 0; i < g.plots.length; i++) {
    if (index === undefined || index === i) gain += harvest(g, i, now.value)
  }
  if (!gain) return
  discover('garden')
  say(
    (g.ordersDone > before ? '订单完成！含奖励共' : '收获卖出，') +
      ' +' +
      gain +
      ' 金币',
  )
  save()
}
function tend(i: number, plot: Plot | null) {
  now.value = Date.now()
  const g = garden.value
  if (!plot) {
    const seed = seeds[selected.value]
    if (g.coins < seed.cost) return say('金币不够，先种点免费的胡萝卜吧')
    g.coins -= seed.cost
    g.plots[i] = plant(selected.value, now.value)
    say('种下了' + seed.name + '，再点一下浇水加速')
  } else if (plot.ready <= now.value) {
    return collect(i)
  } else {
    if (plot.watered)
      return say(seeds[plot.seed].name + '喝饱水了，等它慢慢长大吧')
    plot.watered = true
    plot.ready -= Math.ceil((plot.ready - now.value) / 2)
    say('浇好水了，剩余时间减半！')
  }
  save()
}
function expand() {
  const g = garden.value
  const price = expansion[g.plots.length - 6]
  if (!price) return
  if (g.coins < price)
    return say('再攒 ' + (price - g.coins) + ' 金币就能开垦新地了')
  g.coins -= price
  g.plots.push(null)
  say('新地开好了，种点什么呢？')
  save()
}
</script>
<template>
  <div class="garden-tabs">
    <button :aria-pressed="!showFlowers" @click="showFlowers = false">
      <Leaf :size="16" />我的菜地
    </button>
    <button :aria-pressed="showFlowers" @click="showFlowers = true">
      <Flower2 :size="16" />蝴蝶花圃
    </button>
    <small v-if="showFlowers && ripe">{{ ripe }} 块可收菜</small>
    <small v-else-if="arrived">{{ arrived }} 只来访</small>
    <small v-else>图鉴 {{ butterflyCount }}/{{ butterflies.length }}</small>
  </div>
  <Nursery v-if="showFlowers" :active="active" :now="now" />
  <div v-else class="garden">
    <div class="farm">
      <Meadow class="view" />
      <div class="field">
        <button
          v-for="(tile, i) in tiles"
          :key="i"
          class="plot"
          :class="[tile?.stage, { wet: tile?.watered }]"
          :aria-label="
            '第' +
            (i + 1) +
            '块地，' +
            (!tile
              ? '种植' + seeds[selected].name
              : tile.name +
                (tile.left ? (tile.watered ? '生长中' : '可浇水') : '可收获'))
          "
          @click="tend(i, garden.plots[i])"
        >
          <template v-if="tile">
            <Sprout
              class="veg"
              :crop="tile.stage === 'early' ? '芽' : tile.name"
            />
            <span v-if="tile.left"
              ><Droplets v-if="!tile.watered" :size="13" fill="#7bd9ff" />{{
                duration(tile.left)
              }}</span
            >
            <span v-else>收获</span>
          </template>
          <Plus v-else :size="20" :stroke-width="3" />
        </button>
        <button
          v-for="(price, i) in expansion.slice(tiles.length - 6)"
          :key="'lock' + i"
          class="locked"
          :disabled="i !== 0"
          :aria-label="'开垦土地需 ' + price + ' 金币'"
          @click="expand"
        >
          <LockKeyhole :size="17" />{{ price }} 金
        </button>
      </div>
      <div class="message" role="status">
        {{ notice || '点空地播种，再点浇水。成熟后点一下收菜！' }}
      </div>
    </div>
    <div class="shed">
      <div class="balance">
        <b><Coins :size="19" fill="#ffda54" /> {{ garden.coins }} 金币</b>
        <span>已收 {{ garden.sold }} 株</span>
      </div>
      <div class="label">
        <Leaf :size="17" /> 种子铺 <small>选种后点空地</small>
      </div>
      <div class="seeds">
        <button
          v-for="(seed, i) in seeds"
          :key="seed.name"
          :aria-pressed="selected === i"
          :title="seed.name + ' · 收获可卖 ' + seed.value + ' 金币'"
          @click="choose(i)"
        >
          <Sprout :crop="seed.name" />
          <b>{{ seed.name }}</b>
          <small>{{ duration(seed.seconds) }}</small>
          <strong>{{ seed.cost ? seed.cost + ' 金' : '免费' }}</strong>
        </button>
      </div>
      <div class="order">
        <ShoppingBasket :size="17" /> 订单 · {{ seeds[order.seed].name }}
        {{ garden.delivered }}/{{ order.count }}
        <b>奖励 {{ order.reward }} 金</b>
      </div>
      <button class="collect" :disabled="!ripe" @click="collect()">
        一键收菜（{{ ripe }}）
      </button>
      <small :class="{ warn: warning }">{{
        warning || '自动保存在本机 · 离开也会生长，菜不会枯萎'
      }}</small>
    </div>
  </div>
</template>
<style scoped>
.garden-tabs {
  max-width: 860px;
  margin: 0 auto 13px;
  display: flex;
  align-items: center;
  gap: 7px;
  color: #493528;
}
.garden-tabs button {
  background: #fff8e6;
  border: 1.5px solid #493528;
  border-radius: 9px;
  box-shadow: 0 2px #493528;
  font-weight: bold;
  padding: 6px 12px;
  font-size: 14px;
}
.garden-tabs button[aria-pressed='true'] {
  background: #d6f397;
}
.garden-tabs button + button[aria-pressed='true'] {
  background: #ffd2d4;
}
.garden-tabs small {
  margin-left: auto;
  font-size: 12px;
}
@container (max-width:700px) {
  .garden-tabs {
    max-width: 510px;
  }
}
@container (max-width:390px) {
  .garden-tabs button {
    font-size: 13px;
    padding: 7px;
    gap: 4px;
  }
}
.garden {
  color: #39311f;
  max-width: 860px;
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
  gap: 16px;
  font-variant-numeric: tabular-nums;
}
.farm,
.shed {
  border: 2px solid #493528;
  box-shadow: 0 3px #493528;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.farm {
  background-color: #b9dd59;
  background-image:
    radial-gradient(#93c648 1.5px, transparent 2px),
    radial-gradient(#ebf78a 1.5px, transparent 2px);
  background-position:
    0 0,
    10px 14px;
  background-size:
    23px 27px,
    31px 25px;
}
.view {
  width: 100%;
  display: block;
}
.field {
  flex: 1;
  padding: 2% 6% 4%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: clamp(7px, 1.35cqw, 12px);
}
.plot,
.locked {
  position: relative;
  min-height: 78px;
  border: 2px solid #6d3e27;
  box-shadow:
    0 3px #6d3e27,
    inset 0 4px #f4af63;
  background-color: #c27744;
  background-image:
    radial-gradient(ellipse 4px 2px at 10% 27%, #9f512f 90%, transparent),
    radial-gradient(ellipse 3px 2px at 80% 75%, #9f512f 90%, transparent),
    radial-gradient(ellipse 3px 2px at 24% 85%, #f0a762 90%, transparent),
    radial-gradient(ellipse 3px 2px at 90% 17%, #f0a762 90%, transparent);
  color: #ffdda0;
  border-radius: 10px;
}
.plot.wet {
  background-color: #965330;
  box-shadow:
    0 3px #6d3e27,
    inset 0 4px #b66a40;
}
.locked {
  color: #3e5626;
  font-size: 13px;
  font-weight: bold;
  background: #a0cc4f;
  border: 2px dashed #69953a;
  box-shadow: none;
  gap: 4px;
}
.locked:disabled {
  opacity: 0.68;
}
.veg {
  position: absolute;
  height: 63%;
  width: 80%;
  top: 3%;
  filter: drop-shadow(0 3px #5729175e);
}
.early .veg {
  height: 48%;
  top: 13%;
}
.ripe .veg {
  height: 76%;
  top: -6%;
  animation: bob 1.8s ease-in-out infinite;
}
@keyframes bob {
  50% {
    transform: translateY(-3px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ripe .veg {
    animation: none;
  }
}
.plot span {
  display: flex;
  align-items: center;
  gap: 3px;
  position: absolute;
  bottom: 4px;
  font-weight: bold;
  font-size: 12px;
  background: #6b3926;
  color: #fff9db;
  padding: 0 7px;
  border-radius: 6px;
}
.ripe span {
  background: #ffde66;
  color: #4a311f;
}
.plot.ripe {
  border-color: #ffe670;
  box-shadow:
    0 3px #935023,
    inset 0 0 0 2px #f9bc56;
}
.message {
  text-align: center;
  padding: 10px 3px;
  background: #fff3cb;
  font-size: clamp(12px, 1.7cqw, 14px);
  font-weight: 600;
  border-top: 2px solid #805333;
}
.shed {
  padding: 14px;
  gap: 10px;
  background: #fff9e6;
  font-size: 14px;
}
.balance,
.balance b,
.label,
.order {
  display: flex;
  align-items: center;
  gap: 6px;
}
.balance {
  justify-content: space-between;
  border-bottom: 1px dashed #cbab7c;
  padding-bottom: 9px;
}
.balance b {
  font-size: 17px;
}
.label {
  font-weight: bold;
}
.label small,
.order b {
  margin-left: auto;
}
.shed small {
  color: #695435;
  text-align: center;
  font-size: 12px;
  font-weight: normal;
}
.seeds {
  display: grid;
  gap: 6px;
  flex: 1;
}
.seeds button {
  display: grid;
  grid-template-columns: 32px 1fr 54px 46px;
  text-align: left;
  background: #fffef7;
  padding: 4px 8px;
  border: 2px solid #e6ce9f;
  border-radius: 9px;
  gap: 4px;
}
.seeds svg {
  width: 32px;
}
.seeds strong {
  color: #924b16;
  text-align: right;
  font-size: 13px;
}
.seeds button[aria-pressed='true'] {
  border-color: #47803c;
  background: #def6ae;
}
.order {
  background: #ffebbe;
  padding: 9px;
  border-radius: 8px;
  font-size: 13px;
}
.order b {
  color: #8e4516;
}
.collect {
  background: #437536;
  color: white;
  font-size: 15px;
  font-weight: bold;
  min-height: 40px;
  border: 2px solid #2c4e27;
  border-radius: 8px;
}
.garden button:not(:disabled):hover {
  filter: brightness(1.055);
  transform: translateY(-1px);
}
.garden button:not(:disabled):active {
  transform: translateY(2px);
}
.shed .warn {
  color: #ab3022;
}
@container (max-width:700px) {
  .garden {
    max-width: 510px;
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .field {
    padding: 2% 4% 4%;
  }
  .plot,
  .locked {
    min-height: clamp(62px, 17cqw, 78px);
  }
  .shed {
    padding: 9px;
    gap: 7px;
  }
  .seeds {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 4px;
  }
  .seeds button {
    display: flex;
    flex-direction: column;
    padding: 4px 0;
    gap: 0;
    font-size: 12px;
  }
  .seeds svg {
    width: 26px;
  }
  .seeds small,
  .seeds strong {
    font-size: 11px;
  }
  .label {
    display: none;
  }
  .balance {
    border: none;
    padding-bottom: 0;
  }
  .message {
    padding: 7px 3px;
  }
  .order {
    padding: 6px;
  }
}
</style>
