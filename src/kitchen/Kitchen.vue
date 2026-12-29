<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  ChefHat,
  NotebookText,
  Flame,
  Check,
  Star,
  Heart,
  ArrowLeft,
} from 'lucide-vue-next'
import { buddyName, bond } from '../outing/trip'
import { visitGarden } from '../adventure'
import Sprout from '../games/Sprout.vue'
import { seeds, saveKey } from '../games/garden'
import { menu, kitchenKey, restore, harvestCount } from './recipes'
import Stove from './Stove.vue'
import Dish from './Dish.vue'
const props = defineProps<{ active: boolean }>()
const book = ref(restore(null))
const harvest = ref(0)
const warning = ref(false)
const picked = ref<number[]>([])
const showing = ref(false)
const cooking = ref(false)
const message = ref('')
const served = ref(false)
const round = ref(0)
const hits = ref(0)
const position = ref(0)
const target = computed(() => [43, 67, 30][round.value])
const dish = computed(() =>
  menu.findIndex((r) => r.pair.every((i) => picked.value.includes(i))),
)
const known = computed(() => book.value.best.filter(Boolean).length)
const bonus = computed(() =>
  harvest.value >= 10 ? 2 : harvest.value > 0 ? 1 : 0,
)
const points = computed(() => (book.value.ready?.stars ?? 0) + bonus.value)
const visible = ref(!document.hidden)
const running = computed(() => props.active && visible.value)
let frame = 0,
  elapsed = 0
watch(
  () => running.value && cooking.value,
  (go, _, clean) => {
    if (!go) return
    let time = performance.now()
    function tick(t: number) {
      elapsed += Math.max(0, Math.min(64, t - time))
      time = t
      position.value = 100 - Math.abs(100 - ((elapsed / 15) % 200))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    clean(() => cancelAnimationFrame(frame))
  },
)
function read() {
  try {
    book.value = restore(localStorage.getItem(kitchenKey))
  } catch {
    warning.value = true
  }
}
function save() {
  try {
    localStorage.setItem(kitchenKey, JSON.stringify(book.value))
  } catch {
    warning.value = true
  }
}
function sync(e: StorageEvent) {
  if (!e.key || e.key === kitchenKey) {
    cooking.value = false
    showing.value = false
    read()
  }
  if (!e.key || e.key === saveKey) harvest.value = harvestCount()
}
function visibility() {
  visible.value = !document.hidden
}
watch(
  running,
  (go) => {
    if (go) harvest.value = harvestCount()
  },
  { immediate: true },
)
onMounted(() => {
  read()
  window.addEventListener('storage', sync)
  document.addEventListener('visibilitychange', visibility)
})
onUnmounted(() => {
  window.removeEventListener('storage', sync)
  document.removeEventListener('visibilitychange', visibility)
})
function select(i: number) {
  message.value = ''
  served.value = false
  picked.value = picked.value.includes(i)
    ? picked.value.filter((n) => n !== i)
    : [...picked.value.slice(-1), i]
}
function begin() {
  if (dish.value < 0) return
  cooking.value = true
  round.value = hits.value = position.value = elapsed = 0
  message.value = ''
}
function stir() {
  if (!running.value || !cooking.value) return
  if (Math.abs(position.value - target.value) <= 17) {
    hits.value++
    message.value = '正好！'
  } else message.value = '再试一下～'
  if (round.value < 2) {
    round.value++
    elapsed = round.value === 1 ? 1500 : 0
    position.value = round.value === 1 ? 100 : 0
    return
  }
  cooking.value = false
  const stars = Math.max(1, hits.value)
  const id = dish.value
  book.value.best[id] = Math.max(book.value.best[id], stars)
  book.value.ready = { dish: id, stars }
  showing.value = false
  save()
}
function serve() {
  if (!book.value.ready) return
  message.value =
    buddyName.value + ' 收到专属饼干，亲密度 +' + points.value + '！'
  bond(points.value)
  book.value.meals++
  book.value.ready = null
  picked.value = []
  served.value = true
  save()
}
function repeat(i: number) {
  picked.value = [...menu[i].pair]
  showing.value = served.value = false
  message.value = ''
}
</script>
<template>
  <div class="kitchen">
    <header>
      <b><ChefHat :size="22" />菜园厨房</b>
      <button
        class="toggle"
        :disabled="cooking || !!book.ready"
        @click="showing = !showing"
      >
        <ArrowLeft v-if="showing" :size="17" /><NotebookText
          v-else
          :size="17"
        />
        {{ showing ? '回灶台' : '食谱 ' + known + '/' + menu.length }}
      </button>
    </header>
    <div v-if="showing" class="journal">
      <strong>已上桌 {{ book.meals }} 道 · 点一张食谱备菜</strong>
      <button v-for="(recipe, i) in menu" :key="recipe.name" @click="repeat(i)">
        <Dish :index="i" :class="{ unknown: !book.best[i] }" />
        <span
          ><b
            >{{ book.best[i] ? recipe.name : '神秘菜谱' }}
            {{ '★'.repeat(book.best[i]) }}</b
          >
          <small>{{
            recipe.pair.map((n) => seeds[n].name).join(' + ')
          }}</small></span
        >
      </button>
    </div>
    <template v-else>
      <Stove
        :ingredients="picked"
        :cooking="cooking"
        :running="running"
        :ready="book.ready?.dish"
        :happy="!!book.ready"
      />
      <section v-if="book.ready" class="ready">
        <b
          >{{ menu[book.ready.dish].name }}
          <Star
            v-for="n in 3"
            :key="n"
            :fill="book.ready.stars >= n ? '#ffcd3f' : 'none'"
            :size="20"
          />
        </b>
        <p>{{ menu[book.ready.dish].note }}</p>
        <button class="primary" @click="serve">
          开饭 · 给{{ buddyName }}送宠物饼干
          <Heart fill="#ffccd7" :size="16" /> +{{ points }}
        </button>
      </section>
      <section v-else-if="cooking">
        <b>掌火 {{ round + 1 }} / 3 · {{ message }} 已命中 {{ hits }} 次</b>
        <div class="meter">
          <span :style="{ left: target - 17 + '%' }"></span>
          <i :style="{ left: position + '%' }"></i>
        </div>
        <button class="primary" :disabled="!running" @click="stir">
          <Flame :size="19" />{{
            running ? '指针进入绿区时点这里调火' : '已暂停'
          }}
        </button>
      </section>
      <section v-else>
        <b role="status">{{ served ? message : '挑两种菜，自由搭配吧！' }}</b>
        <div class="ingredients">
          <button
            v-for="(seed, i) in seeds"
            :key="seed.name"
            :aria-pressed="picked.includes(i)"
            @click="select(i)"
          >
            <Check
              v-if="picked.includes(i)"
              class="mark"
              :size="14"
              :stroke-width="3"
            />
            <Sprout :crop="seed.name" />{{ seed.name }}
          </button>
        </div>
        <button class="primary" :disabled="dish < 0" @click="begin">
          {{
            dish < 0
              ? '已选 ' + picked.length + ' / 2'
              : '开火 · ' + (book.best[dish] ? menu[dish].name : '发现新食谱')
          }}
        </button>
      </section>
      <footer>
        <span>{{
          bonus
            ? '收获 ' + harvest + ' 株，开饭额外 +' + bonus + ' 亲密度'
            : '食材不限量，菜园收获 1 株和 10 株有奖励'
        }}</span>
        <button @click="visitGarden">去菜园 ↗</button>
      </footer>
    </template>
    <small v-if="warning">存档暂不可用，进度可能只在本次有效。</small>
  </div>
</template>
<style scoped>
.kitchen {
  padding: clamp(10px, 2.4cqw, 20px);
  color: #542f23;
  background: #fff5da;
  min-height: 100%;
  user-select: none;
  touch-action: manipulation;
}
.kitchen > * {
  max-width: 780px;
  margin-inline: auto;
}
header,
header b,
footer,
.ready b {
  display: flex;
  align-items: center;
  gap: 7px;
}
header,
footer {
  justify-content: space-between;
}
header {
  font-size: clamp(16px, 2.6cqw, 20px);
  margin-bottom: 12px;
}
button {
  font-weight: bold;
  border: 2px solid #633527;
  border-radius: 10px;
  box-shadow: 0 2px #633527;
}
button:not(:disabled):hover {
  filter: brightness(1.055);
}
button:not(:disabled):active {
  transform: translateY(2px);
  box-shadow: none;
}
.toggle {
  background: #ffdf89;
  font-size: 14px;
  padding: 6px 11px;
}
.toggle:disabled {
  opacity: 0.82;
}
section {
  padding: 16px 0 3px;
  text-align: center;
}
.ingredients {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(5px, 1.3cqw, 12px);
  margin: 10px auto 14px;
}
.ingredients button {
  position: relative;
  background: #fffdf1;
  flex-direction: column;
  gap: 2px;
  font-size: clamp(12px, 2cqw, 15px);
  padding: 7px 0;
}
.ingredients svg:not(.mark) {
  width: clamp(28px, 6cqw, 46px);
}
.ingredients button[aria-pressed='true'] {
  background: #e2f5af;
  border-color: #488350;
}
.mark {
  position: absolute;
  top: 3px;
  right: 3px;
  color: #234f2e;
  background: #fffed6;
  border-radius: 9px;
}
.primary {
  width: 100%;
  min-height: 44px;
  background: #d55434;
  color: #fff;
  padding: 6px 12px;
  font-size: clamp(14px, 2cqw, 16px);
  overflow-wrap: anywhere;
  flex-wrap: wrap;
}
.primary:disabled {
  background: #f6cb90;
  color: #54301f;
  opacity: 1;
  border-color: #b38151;
  box-shadow: none;
}
footer {
  font-size: 13px;
  margin-top: 8px;
  gap: 5px;
}
footer button {
  border: none;
  box-shadow: none;
  white-space: nowrap;
  min-height: 36px;
  color: #34662d;
}
.ready b {
  justify-content: center;
  font-size: 19px;
  margin: 10px 0;
}
.meter {
  position: relative;
  background: #f7b172;
  border: 3px solid;
  margin: 28px 8px;
  height: 32px;
  border-radius: 8px;
}
.meter span {
  position: absolute;
  width: 34%;
  height: 100%;
  background: #79cd6c;
  border-inline: 2px solid #38592a;
}
.meter i {
  position: absolute;
  top: -10px;
  height: 46px;
  background: #fff8ce;
  width: 10px;
  border: 3px solid #392836;
  transform: translateX(-50%);
  border-radius: 4px;
}
.journal {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.journal strong {
  grid-column: 1/-1;
}
.journal button {
  background: #fffdf2;
  justify-content: flex-start;
  text-align: left;
  padding: 9px;
  min-height: 76px;
}
.journal svg {
  width: clamp(42px, 8cqw, 62px);
}
.journal small {
  display: block;
  color: #82543a;
  font-weight: normal;
}
.unknown {
  filter: grayscale(1);
  opacity: 0.5;
}
@container (max-width:540px) {
  .journal {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .journal button {
    min-height: 60px;
  }
  footer {
    font-size: 12px;
  }
  .toggle {
    font-size: 13px;
    padding: 6px;
  }
}
</style>
