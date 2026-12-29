<script setup lang="ts">
import { computed } from 'vue'
import { Check, ChevronRight, Heart, MapPinned, Store } from 'lucide-vue-next'
import { openApp } from '../../system'
import { goOut, trip, mailReady } from '../../outing/trip'
import { birdCount, species } from '../../outing/birds/album'
import { butterflies, butterflyCount } from '../../games/flowers/garden'
import { stalls, stamps, visitFair } from '../../fair/ticket'
import { visitFlowers } from '../../adventure'
import { rewards } from '../../rewards'
import { events, medals, visitEvent } from '../../games/rally'
import Accessory from '../../wardrobe/Accessory.vue'
import { book } from '../../kitchen/store'
import Pixel from '../../Pixel.vue'
import Buddy from '../../outing/Buddy.vue'
import FishArt from '../../outing/FishArt.vue'
import TrailItem from '../../outing/TrailItem.vue'
import ShellArt from '../../outing/ShellArt.vue'
import CampBadge from '../../outing/CampBadge.vue'
import Feathers from '../../outing/birds/Feathers.vue'
import Butterfly from '../../games/flowers/Butterfly.vue'
import Panorama from './Panorama.vue'

const pals = computed(() =>
  (['cat', 'dog'] as const).map((pet) => {
    const points = trip[pet]
    const next = [6, 20, 50].find((n) => n > points)
    return { pet, points, next, name: pet === 'cat' ? '小猫' : '小狗' }
  }),
)
const kinds = (counts: number[]) => counts.filter(Boolean).length
const sections = computed(() => [
  {
    title: '山湖见闻',
    icon: MapPinned,
    items: [
      {
        title: '湖边钓鱼',
        unit: '鱼种',
        color: '#caeffb',
        art: FishArt,
        props: { index: 1 },
        n: kinds(trip.catches),
        max: trip.catches.length,
        go: () => goOut('lake'),
      },
      {
        title: '爬山寻宝',
        unit: '纪念品',
        color: '#e4efbb',
        art: TrailItem,
        props: { index: 0 },
        n: kinds(trip.finds),
        max: trip.finds.length,
        go: () => goOut('hike'),
      },
      {
        title: '沙滩赶海',
        unit: '藏品',
        color: '#ffdfb6',
        art: ShellArt,
        props: { index: 0 },
        n: kinds(trip.shells),
        max: trip.shells.length,
        go: () => goOut('beach'),
      },
      {
        title: '星夜露营',
        unit: '徽章',
        color: '#dedbff',
        art: CampBadge,
        props: { index: 2 },
        n: kinds(trip.badges),
        max: trip.badges.length,
        go: () => goOut('camp'),
      },
      {
        title: '观鸟小径',
        unit: '鸟种',
        color: '#cfefcd',
        art: Feathers,
        props: { i: 4 },
        n: birdCount.value,
        max: species.length,
        go: () => goOut('birds'),
      },
      {
        title: '旅行来信',
        unit: '已拆',
        color: '#ffe0d9',
        art: Pixel,
        props: { name: 'letter' },
        n: kinds(trip.letters),
        max: trip.letters.length,
        go: () => goOut('mail'),
        alert: mailReady.value ? '有新信' : '',
      },
    ],
  },
  {
    title: '小镇收藏',
    icon: Store,
    items: [
      {
        title: '蝴蝶花圃',
        unit: '蝶种',
        color: '#ffe0ef',
        art: Butterfly,
        props: { index: 2 },
        n: butterflyCount.value,
        max: butterflies.length,
        go: visitFlowers,
      },
      {
        title: '菜园厨房',
        unit: '食谱',
        color: '#ffe4b2',
        art: Pixel,
        props: { name: 'kitchen' },
        n: kinds(book.value.best),
        max: book.value.best.length,
        go: () => openApp('kitchen'),
        alert: book.value.ready ? '待上桌' : '',
      },
      {
        title: '山湖夜市',
        unit: '印章',
        color: '#e1dcfa',
        art: Pixel,
        props: { name: 'fair' },
        n: stamps.value.length,
        max: stalls.length,
        go: () => visitFair(),
      },
      {
        title: '山湖游园会',
        unit: '奖章',
        color: '#d8f6cd',
        art: Accessory,
        props: { item: 'frog' },
        n: medals.value,
        max: events.length,
        go: () => visitEvent(),
      },
      {
        title: '萌宠衣柜',
        unit: '装扮',
        color: '#ffdfd2',
        art: Pixel,
        props: { name: 'wardrobe' },
        n: rewards.value.filter((r) => r.unlocked).length,
        max: rewards.value.length,
        go: () => openApp('wardrobe'),
      },
    ],
  },
])
</script>

<template>
  <div class="records">
    <div class="paper">
      <button class="companions" @click="goOut('cabin')" title="到小屋陪陪伙伴">
        <Panorama class="panorama" />
        <span class="pal" v-for="pal in pals" :key="pal.pet">
          <Buddy :species="pal.pet" class="picture" />
          <span
            class="caption"
            :title="
              pal.next
                ? '再攒 ' + (pal.next - pal.points) + ' 点亲密度就能升级'
                : '已经是最好的朋友啦'
            "
          >
            <b>{{ pal.name }}亲密度</b>
            <span class="points"
              ><Heart :size="13" fill="#ff7982" stroke="#ad4155" />{{
                pal.points
              }}{{ pal.next ? ' / ' + pal.next : '' }}</span
            >
          </span>
        </span>
        <span class="cabin">去小屋<ChevronRight :size="13" /></span>
      </button>
      <section v-for="section in sections" :key="section.title">
        <h3>
          <component :is="section.icon" :size="16" />{{ section.title }}
          <i></i>
          <small
            >收集 {{ section.items.reduce((n, r) => n + r.n, 0) }} /
            {{ section.items.reduce((n, r) => n + r.max, 0) }}</small
          >
        </h3>
        <div class="destinations">
          <button
            v-for="item in section.items"
            :key="item.title"
            class="entry"
            :class="{ done: item.n === item.max }"
            @click="item.go()"
          >
            <span class="stamp" :style="{ backgroundColor: item.color }">
              <component class="art" :is="item.art" v-bind="item.props" />
            </span>
            <span class="line">
              <b>{{ item.title }}</b>
              <small>{{ item.unit }} {{ item.n }} / {{ item.max }}</small>
            </span>
            <span class="meter" aria-hidden="true">
              <i
                v-for="k in item.max"
                :key="k"
                :class="{ inked: k <= item.n }"
              ></i>
            </span>
            <span v-if="item.alert" class="alert">{{ item.alert }}</span>
            <Check
              v-else-if="item.n === item.max"
              class="check"
              :size="17"
              :stroke-width="3"
              aria-label="已集齐"
            />
            <ChevronRight class="arrow" :size="15" />
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
<style scoped>
.records {
  min-height: calc(100% - 49px);
  container-type: inline-size;
  background-color: #fff8e6;
  background-image:
    linear-gradient(#c6974010 1px, transparent 1px),
    linear-gradient(90deg, #c6974010 1px, transparent 1px);
  background-size: 18px 18px;
  color: #493529;
  font-variant-numeric: tabular-nums;
}
.paper {
  max-width: 680px;
  margin: auto;
  padding: 12px clamp(8px, 2.4cqw, 16px) 18px;
}
.companions {
  position: relative;
  isolation: isolate;
  border: 2px solid #443831;
  border-radius: 12px;
  width: 100%;
  height: clamp(88px, 17cqw, 102px);
  background: #96dcff;
  justify-content: space-between;
  align-items: end;
  padding: 0 clamp(8px, 3cqw, 20px) 10px;
  box-shadow: 0 3px #443831;
  overflow: hidden;
}
.panorama {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  z-index: -1;
}
.pal {
  display: flex;
  align-items: end;
  gap: 7px;
}
.pal:nth-of-type(2) {
  flex-direction: row-reverse;
}
.picture {
  width: clamp(48px, 12cqw, 72px);
  filter: drop-shadow(0 3px 0 #12513b44);
}
.caption {
  position: relative;
  text-align: left;
  background: #fff9de;
  color: #343447;
  border: 1.5px solid #4a4353;
  border-radius: 6px;
  box-shadow: 0 2px #4a4353;
  padding: 6px 9px 5px;
  line-height: 1.4;
  font-size: 13px;
}
.caption::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 25%;
  width: 50%;
  height: 7px;
  transform: rotate(-5deg);
  background: #ffd878e6;
}
.points {
  display: flex;
  align-items: center;
  margin-top: 3px;
  gap: 4px;
  color: #8f3650;
  font-weight: bold;
}
.cabin {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  font-size: 12px;
  background: #fff2ad;
  border: 1.5px solid #534134;
  border-radius: 16px;
  padding: 3px 4px 3px 8px;
  box-shadow: 0 2px #6a5335;
}
.companions:hover .cabin {
  background: #ffcf74;
}
h3 {
  margin: 12px 0 6px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #573d2c;
}
h3 i {
  flex: 1;
  border-top: 1.5px dashed #c09f72;
}
small {
  font-size: 12px;
  font-weight: normal;
  color: #70573d;
}
.destinations {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px 10px;
}
.entry {
  min-width: 0;
  min-height: 51px;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto 15px;
  grid-template-rows: auto auto;
  gap: 3px 7px;
  text-align: left;
  background: #fffef6;
  border: 1.5px solid #ccac83;
  border-radius: 10px;
  box-shadow: 0 2px #e3c9a1;
  padding: 5px 7px;
}
.entry:hover,
.entry:focus-visible {
  background: #fff0c1;
  border-color: #94673b;
}
.stamp {
  display: grid;
  place-items: center;
  grid-area: 1/1/3/2;
  aspect-ratio: 1;
  border: 1px dashed #54463877;
  border-radius: 8px;
  transform: rotate(-4deg);
}
.entry:nth-child(even) .stamp {
  transform: rotate(4deg);
}
.stamp .art {
  width: 74%;
  height: 74%;
  filter: drop-shadow(0 1px #5431244d);
}
.line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  grid-area: 1/2/2/3;
  gap: 3px;
  font-size: 14px;
  white-space: nowrap;
  line-height: 1.3;
}
.meter {
  grid-area: 2/2/3/3;
  height: 6px;
  display: flex;
  gap: 3px;
  align-self: start;
  margin-top: 1px;
}
.meter i {
  flex: 1;
  background: #eaddc3;
  border-radius: 2px;
}
.meter .inked {
  background: #44977d;
}
.alert,
.check {
  grid-area: 1/3/3/4;
}
.alert {
  font-size: 11px;
  background: #ffded1;
  color: #a53530;
  padding: 3px 4px;
  border-radius: 5px;
  font-weight: bold;
}
.arrow {
  grid-area: 1/4/3/5;
  color: #906641;
}
.done {
  border-color: #72a67e;
}
.check {
  color: #267350;
}
@container (max-width:562px) {
  .entry {
    grid-template-columns: 34px minmax(0, 1fr) 12px;
    gap: 1px 5px;
    position: relative;
    padding: 6px;
  }
  .line {
    flex-direction: column;
    align-items: start;
    gap: 1px;
    font-size: 13px;
  }
  .meter {
    height: 4px;
    gap: 1px;
  }
  .arrow {
    grid-area: 1/3/3/4;
  }
  .check,
  .alert {
    position: absolute;
    grid-area: auto;
    right: 5px;
    top: 6px;
    background: #fffef6;
  }
  .alert {
    font-size: 0;
    background: #f6614f;
    width: 8px;
    height: 8px;
  }
  .check {
    top: auto;
    bottom: 3px;
    left: 29px;
    border-radius: 50%;
    height: 14px;
    width: 14px;
  }
  .pal {
    gap: 4px;
  }
  .caption {
    padding: 5px;
    font-size: 12px;
  }
  .caption b {
    font-size: 11px;
  }
}
@container (max-width:380px) {
  .paper {
    padding: 8px 6px 15px;
  }
  .companions {
    height: 104px;
    padding: 0 6px 8px;
  }
  .cabin {
    top: 7px;
    bottom: auto;
  }
  .picture {
    width: 43px;
  }
  .destinations {
    gap: 7px;
  }
  .entry {
    grid-template-columns: 30px minmax(0, 1fr) 10px;
    gap: 2px 4px;
    padding: 5px;
  }
  .line {
    font-size: 12px;
  }
  .line small {
    font-size: 11px;
  }
  .arrow {
    width: 12px;
  }
  .check {
    left: 24px;
  }
}
</style>
