<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Heart, ArrowRight } from 'lucide-vue-next'
import { prefs } from '../../system'
import Guest from './Guest.vue'
import ShavedIce from './ShavedIce.vue'
import Stall from './Stall.vue'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ stamp: [] }>()
const menu = [
  ['爱心碗', '海浪碗', '星星碗'],
  ['草莓', '蓝莓', '芒果'],
  ['樱桃', '薄荷叶', '柠檬片'],
]
const guests = ['桃桃兔', '松果熊', '团团熊猫']
const thanks = [
  '好甜！耳朵都要竖起来啦！',
  '哇，像在吃一朵小雪云！',
  '冰冰凉凉，正合我意！',
]
const count = ref(0)
const guest = computed(() => count.value % guests.length)
const order = ref([0, 2, 1])
const picked = ref([-1, -1, -1])
const happy = ref(false)
const wants = computed(() => order.value.map((n, i) => menu[i][n]))
const ready = computed(() => picked.value.every((n, i) => n === order.value[i]))
const hint = computed(() => {
  if (happy.value) return '已送出 ' + (count.value + 1) + ' 碗'
  if (ready.value) return '配齐啦，趁凉送上吧！'
  const i = picked.value.findIndex((n, i) => n >= 0 && n !== order.value[i])
  if (i >= 0) return '换成' + wants.value[i] + '吧～'
  return ['先挑个碗吧', '淋上果味糖浆', '加点小装饰'][picked.value.indexOf(-1)]
})
function serve() {
  if (!props.active || !ready.value) return
  if (happy.value) {
    count.value++
    order.value = order.value.map(
      (n) => (n + 1 + Math.floor(Math.random() * 2)) % 3,
    )
    picked.value = [-1, -1, -1]
    happy.value = false
  } else {
    happy.value = true
    if (count.value === 0) emit('stamp')
  }
}
</script>
<template>
  <div class="ice" :class="{ moving: active && prefs.animation }">
    <div class="stage">
      <Stall class="stall" />
      <div class="counter"></div>
      <Guest class="guest" :key="count" :id="guest" :happy="happy" />
      <div class="tray">
        <ShavedIce
          :key="picked.join()"
          :bowl="picked[0]"
          :syrup="picked[1]"
          :extra="picked[2]"
        />
      </div>
      <div class="note" role="status">
        <b>{{ guests[guest] }}{{ happy ? ' · 谢谢你！' : '想要一碗刨冰' }}</b>
        <div v-if="!happy" class="order">
          <span
            v-for="(item, i) of wants"
            :key="i"
            :class="{ done: picked[i] === order[i] }"
            >{{ item }}</span
          >
        </div>
        <strong v-else>{{ thanks[guest] }}</strong>
      </div>
      <div v-if="happy" class="hearts" aria-hidden="true">
        <Heart
          v-for="i in 3"
          :key="i"
          :size="i === 2 ? 24 : 16"
          fill="#ff678a"
          color="#ffedd0"
        />
      </div>
    </div>
    <div class="menu-grid">
      <div
        v-for="(row, i) in menu"
        :key="i"
        class="ingredients"
        role="group"
        :aria-label="['碗', '口味', '点缀'][i]"
      >
        <b>{{ ['碗', '口味', '点缀'][i] }}</b>
        <button
          v-for="(name, j) in row"
          :key="name"
          :aria-pressed="picked[i] === j"
          :class="{ correct: picked[i] === j && order[i] === j }"
          :disabled="happy || !active"
          @click="picked[i] = j"
        >
          <ShavedIce
            :part="i"
            :bowl="i === 0 ? j : undefined"
            :syrup="i === 1 ? j : undefined"
            :extra="i === 2 ? j : undefined"
          />
          {{ name }}
          <Check
            v-if="picked[i] === j && order[i] === j"
            class="check"
            :size="14"
            :stroke-width="3"
          />
        </button>
      </div>
    </div>
    <div class="serve">
      <b role="status">{{ hint }}</b>
      <button :disabled="!active || !ready" @click="serve">
        {{ happy ? '下一位' : '送上刨冰' }}<ArrowRight :size="17" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.ice {
  container-type: inline-size;
  color: #4e2c47;
  font-size: 14px;
  font-weight: 700;
  touch-action: manipulation;
  user-select: none;
  background: #fff0dd;
  border-radius: 14px;
  padding-bottom: 6px;
}
.stage {
  position: relative;
  height: clamp(204px, 29cqw, 226px);
  overflow: hidden;
  border: 3px solid #452943;
  border-radius: 14px;
  background: #433d79;
}
.stall,
.counter,
.guest,
.note,
.tray,
.hearts {
  position: absolute;
}
.stall {
  inset: 0;
  width: 100%;
  height: 100%;
}
.counter {
  bottom: 0;
  width: 100%;
  height: 23%;
  border-top: 4px solid #582f47;
  background: linear-gradient(
    #ffe69f 9%,
    #f4af71 9% 67%,
    #9f4b51 67% 73%,
    #d16d51 73% 80%,
    #b05249 80%
  );
}
.guest {
  height: 70%;
  bottom: 17%;
  left: 13%;
  filter: drop-shadow(0 3px #8d3e5444);
}
.tray {
  height: 80%;
  right: 8%;
  bottom: 6%;
  aspect-ratio: 72/76;
}
.tray:before {
  content: '';
  position: absolute;
  bottom: -1%;
  left: 4%;
  width: 92%;
  height: 9%;
  border-radius: 50%;
  background: #fffdec;
  box-shadow:
    0 3px #b16a67,
    0 6px #66364a;
}
.tray svg {
  position: relative;
  width: 100%;
}
.note {
  left: 50%;
  transform: translateX(-50%);
  top: 34%;
  width: min(250px, 36%);
  text-align: center;
  padding: 10px 6px;
  background: #fffbed;
  border: 3px solid #502d46;
  border-radius: 15px;
  box-shadow: 0 4px #391c4655;
}
.note b {
  display: block;
  margin-bottom: 6px;
}
.note strong {
  color: #b4435c;
}
.order {
  display: flex;
  justify-content: center;
  gap: 4px;
}
.order span {
  background: #ffe0db;
  border-radius: 6px;
  padding: 3px 7px;
  color: #893c55;
}
.order .done {
  background: #bcf5dc;
  color: #125f55;
}
.hearts {
  bottom: 58%;
  left: 5%;
  display: flex;
  align-items: end;
  gap: 2px;
}
.hearts svg:nth-child(2) {
  margin-bottom: 20px;
}
.menu-grid {
  display: grid;
  gap: 8px;
  margin: 12px 10px 12px 6px;
}
.ingredients {
  display: grid;
  grid-template-columns: 46px repeat(3, minmax(0, 1fr));
  align-items: center;
  gap: 8px;
  text-align: center;
}
.ingredients b {
  color: #90535b;
}
button {
  position: relative;
  min-height: 48px;
  font-weight: inherit;
  color: inherit;
  background: #fffdf6;
  border: 2px solid #dfb5a1;
  border-radius: 10px;
  box-shadow: 0 2px #c28985;
}
.ingredients button svg:first-child {
  width: 39px;
  height: 38px;
  flex-shrink: 0;
}
.ingredients button:not(:disabled):hover {
  border-color: #ad5272;
}
.ingredients button[aria-pressed='true'] {
  background: #ffd9e0;
  border-color: #c64f70;
}
.ingredients button.correct {
  border-color: #378871;
  background: #cbf5dc;
  opacity: 1;
}
.check {
  position: absolute;
  right: 5px;
  top: 5px;
  color: #226655;
}
.serve {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px 4px 16px;
  gap: 4px;
}
.serve button {
  background: #ff8dac;
  border-color: #462940;
  box-shadow: 0 3px #462940;
  min-height: 43px;
  width: 35%;
  min-width: 106px;
}
.serve button:not(:disabled):hover {
  background: #ffafba;
}
button:not(:disabled):active {
  transform: translateY(2px);
  box-shadow: none;
}
@media (prefers-reduced-motion: no-preference) {
  .moving .guest {
    animation: bob 2s steps(2) infinite alternate;
  }
  .moving .tray svg {
    animation: drop 0.23s ease-out;
  }
  .moving .hearts {
    animation: drop 0.3s ease-out;
  }
}
@keyframes bob {
  to {
    transform: translateY(-3px);
  }
}
@keyframes drop {
  from {
    transform: translateY(-9px) scale(0.93);
  }
}
@container (max-width:680px) {
  .guest {
    left: 6%;
    height: 61%;
  }
  .tray {
    right: 4%;
    height: 67%;
  }
  .hearts {
    left: 2%;
    bottom: 64%;
  }
  .note {
    font-size: 13px;
    width: 210px;
  }
  .ingredients {
    gap: 5px;
    grid-template-columns: 34px repeat(3, minmax(0, 1fr));
  }
}
@container (max-width:520px) {
  .stage {
    height: 219px;
  }
  .note {
    top: 18%;
    width: 234px;
    padding: 4px 3px;
  }
  .note b {
    margin-bottom: 2px;
  }
  .order span {
    padding: 2px 6px;
  }
  .tray {
    height: 50%;
    right: 10%;
    bottom: 4%;
  }
  .guest {
    height: 40%;
    left: 13%;
    bottom: 14%;
  }
  .hearts {
    bottom: 25%;
    left: 44%;
    gap: 0;
  }
  .ingredients,
  .serve {
    font-size: 13px;
  }
  .ingredients button {
    flex-direction: column;
    gap: 0;
    padding: 2px 0;
  }
  .ingredients button svg:first-child {
    width: 33px;
    height: 28px;
  }
  .serve {
    padding-left: 10px;
  }
  .check {
    top: 2px;
    right: 2px;
  }
}
@container (max-width:330px) {
  .guest {
    left: 7%;
  }
  .tray {
    right: 5%;
  }
  .hearts {
    left: 39%;
  }
}
</style>
