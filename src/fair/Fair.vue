<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import {
  Fish,
  IceCreamBowl,
  Sparkles,
  Check,
  Store,
  ChevronRight,
} from 'lucide-vue-next'
import { openApp, prefs } from '../system'
import { stand, stamp, stamps, finished, volatile } from './ticket'
import { Bay } from '../scenery'
import Accessory from '../wardrobe/Accessory.vue'
import Booth from './Booth.vue'

defineProps<{ active: boolean }>()
const vendors = [
  {
    id: 'scoop',
    title: '捞金鱼',
    mission: '捞到一条鱼',
    icon: Fish,
    game: defineAsyncComponent(() => import('./scoop/Scoop.vue')),
  },
  {
    id: 'ice',
    title: '甜品摊',
    mission: '做一碗刨冰',
    icon: IceCreamBowl,
    game: defineAsyncComponent(() => import('./ice/Ice.vue')),
  },
  {
    id: 'sky',
    title: '湖上烟花',
    mission: '放一朵烟花',
    icon: Sparkles,
    game: defineAsyncComponent(() => import('./sky/Sky.vue')),
  },
] as const
const visited = ref(new Set([stand.value]))
const market = ref<HTMLElement>()
watch(stand, (id) => {
  visited.value.add(id)
  market.value?.parentElement?.scrollTo(0, 0)
})
</script>
<template>
  <div ref="market" class="night-fair" :class="{ entrance: stand === 'gate' }">
    <nav aria-label="山湖夜市摊位">
      <button :aria-pressed="stand === 'gate'" @click="stand = 'gate'">
        <Store :size="18" />夜市
      </button>
      <button
        v-for="spot in vendors"
        :key="spot.id"
        :data-stall="spot.id"
        :aria-pressed="stand === spot.id"
        @click="stand = spot.id"
      >
        <component :is="spot.icon" :size="18" />{{ spot.title }}
        <Check
          v-if="stamps.includes(spot.id)"
          class="tick"
          :size="16"
          :stroke-width="4"
          aria-label="已盖章"
        />
      </button>
      <button
        class="pass"
        :aria-label="'集章卡，已得 ' + stamps.length + ' 枚印章'"
        @click="stand = 'gate'"
      >
        <Accessory item="lantern" /><span>集章卡</span>{{ stamps.length }}/3
      </button>
    </nav>
    <div v-if="stand === 'gate'" class="gate">
      <div class="street">
        <Bay class="background" :moving="active && prefs.animation" />
        <div class="garland" aria-hidden="true">
          <Pixel
            v-for="k in 10"
            :key="k"
            name="fair"
            :style="{ marginTop: (1 - ((k - 5.5) / 5) ** 2) * 5 + '%' }"
          />
        </div>
        <div class="banner">
          <h2>山湖夜市</h2>
          <div>今晚，去湖边赶个集</div>
        </div>
        <div class="stands">
          <button
            v-for="spot in vendors"
            :key="spot.id"
            @click="stand = spot.id"
          >
            <Booth :id="spot.id" />
            <b>{{ spot.title }}<ChevronRight :size="16" /></b>
          </button>
        </div>
      </div>
      <div class="ticket">
        <div class="stamp-list">
          <button
            v-for="spot in vendors"
            :key="spot.id"
            :class="{ done: stamps.includes(spot.id) }"
            @click="stand = spot.id"
          >
            <span
              ><component :is="spot.icon" :size="24" /><Check
                v-if="stamps.includes(spot.id)"
                class="tick"
                :size="17"
                :stroke-width="4"
            /></span>
            {{ spot.mission }}
          </button>
        </div>
        <button class="prize" @click="openApp('wardrobe')">
          <Accessory item="lantern" />
          <span>
            <b>{{ finished ? '月兔灯到手啦' : '集齐三枚章，领月兔灯' }}</b>
            <small>{{ finished ? '去给伙伴戴上' : '到萌宠衣柜试戴' }}</small>
          </span>
          <ChevronRight :size="17" />
        </button>
      </div>
    </div>
    <template v-for="spot in vendors" :key="spot.id">
      <component
        :is="spot.game"
        v-if="visited.has(spot.id)"
        v-show="stand === spot.id"
        :active="active && stand === spot.id"
        @stamp="stamp(spot.id)"
      />
    </template>
    <div v-if="volatile" class="error" role="status">
      当前浏览器无法保存印章，请勿刷新。
    </div>
  </div>
</template>
<style scoped>
.night-fair {
  min-height: 100%;
  padding: 14px clamp(10px, 2.4cqw, 20px) 20px;
  background: #fff6e3;
  color: #342641;
  user-select: none;
  touch-action: manipulation;
}
.night-fair > * {
  max-width: 860px;
  margin-inline: auto;
}
nav {
  display: flex;
  align-items: center;
  gap: clamp(5px, 1.3cqw, 12px);
  margin-bottom: 16px;
}
nav button {
  position: relative;
  font-weight: bold;
  font-size: 15px;
  flex: 1;
  white-space: nowrap;
  min-height: 42px;
  background: #fffdf6;
  border: 2px solid #342641;
  box-shadow: 0 3px #342641;
  border-radius: 11px;
}
nav button:hover {
  background: #ffe0e8;
}
nav [aria-pressed='true'] {
  background: #ffbe7b;
  box-shadow: 0 1px #342641;
  transform: translateY(2px);
}
nav .pass {
  flex: none;
  padding: 0 14px;
  background: #39325f;
  color: #ffe984;
}
.pass svg {
  width: 24px;
}
.tick {
  position: absolute;
  top: -5px;
  right: -4px;
  background: #93eaab;
  border: 1px solid #20694e;
  color: #20694e;
  border-radius: 50%;
  padding: 1px;
}
.street {
  position: relative;
  isolation: isolate;
  background: #141836;
  height: clamp(310px, 46cqw, 392px);
  border: 2px solid #30253f;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 3px #30253f;
  color: #ffedc8;
}
.background {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.garland {
  position: absolute;
  inset: -4% -1% auto;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.garland::before {
  content: '';
  position: absolute;
  border-bottom: 3px solid #765167;
  border-radius: 50%;
  bottom: 40%;
  width: 124%;
  left: -12%;
  height: 230%;
}
.garland .pixel {
  width: clamp(24px, 5cqw, 42px);
  filter: drop-shadow(0 1px 5px #ffae5180);
}
.banner {
  position: absolute;
  left: 50%;
  top: 8%;
  transform: translateX(-50%);
  white-space: nowrap;
  text-align: center;
}
h2 {
  margin: 0;
  padding: 3px 20px 4px;
  background: #8d283d;
  border: 3px solid #f5b561;
  box-shadow:
    inset 0 0 0 3px #b95049,
    0 4px #3a152a;
  border-radius: 8px;
  letter-spacing: 0.2em;
  text-indent: 0.2em;
  font-size: clamp(20px, 4cqw, 34px);
  text-shadow: 0 3px #692043;
}
.banner div {
  margin-top: 10px;
  font-size: clamp(12px, 2cqw, 15px);
  text-shadow:
    0 2px 3px #10102b,
    0 1px 6px #10102b;
  font-weight: bold;
}
.stands {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  background: linear-gradient(transparent 65%, #341935d6 65%);
}
.stands button {
  width: 32%;
  flex-direction: column;
  gap: 0;
  padding-bottom: 14px;
}
.stands button:hover svg {
  transform: translateY(-4px);
}
.stands button > svg {
  width: 90%;
  max-width: 226px;
  filter: drop-shadow(0 -5px 12px #ffbb4b44);
}
.stands b {
  display: flex;
  align-items: center;
  padding: 5px 11px;
  color: #46233e;
  margin-top: -11px;
  isolation: isolate;
  border: 2px solid #46233e;
  box-shadow: 0 3px #190e24;
  border-radius: 10px;
  background: #fff1b7;
}
.stands button:hover b {
  background: #ffc376;
}
.ticket,
.stamp-list {
  display: flex;
  align-items: stretch;
}
.ticket {
  margin-top: 17px;
  background: #fff0c8;
  border: 2px solid #532e43;
  border-radius: 13px;
  box-shadow: 0 3px #532e43;
  overflow: hidden;
}
.stamp-list {
  flex: 1;
  padding: 12px 0;
}
.stamp-list button {
  flex: 1;
  flex-direction: column;
  font-size: 13px;
  font-weight: 600;
}
.stamp-list span {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: #785047;
  border: 2px dashed #ca9357;
  border-radius: 50%;
}
.stamp-list .done span {
  background: #ffbd88;
  color: #af263f;
  border: 3px double;
  transform: rotate(-10deg);
}
.prize {
  flex: 0 0 40%;
  text-align: left;
  border-left: 2px dashed #bd8a58;
  background: #ffdb99;
}
.prize svg:first-child {
  width: 46px;
}
.prize small {
  display: block;
  margin-top: 2px;
}
.prize:hover {
  background: #ffcd83;
}
.error {
  margin-top: 10px;
  font-size: 13px;
  color: #9c1f23;
}
@container (max-width:620px) {
  nav button {
    font-size: 13px;
    min-height: 38px;
    gap: 3px;
  }
  nav .pass {
    padding: 0 5px;
  }
  nav .pass span {
    display: none;
  }
  .stands b {
    padding: 5px 6px;
    font-size: 14px;
  }
  .ticket {
    flex-direction: column;
  }
  .prize {
    border-left: 0;
    border-top: 2px dashed #bd8a58;
    padding: 9px 5px;
    gap: 12px;
  }
  .prize svg:first-child {
    width: 34px;
  }
  .stamp-list button {
    font-size: 12px;
  }
}
@container (max-width:440px) {
  nav button {
    font-size: 12px;
  }
  nav button svg:not(.tick, .lantern),
  .stands b svg {
    display: none;
  }
  nav button:first-child {
    flex: 0.73;
  }
  nav .pass {
    font-size: 11px;
  }
  .pass svg {
    width: 17px;
  }
  .stands button > svg {
    width: 100%;
  }
  .stands b {
    font-size: 13px;
    padding: 4px 9px;
    margin-top: -6px;
  }
  .street {
    height: clamp(252px, 75cqw, 306px);
  }
  .banner {
    top: 11%;
  }
}
</style>
