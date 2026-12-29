<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowRight,
  Fish,
  Mountain,
  Waves,
  Camera,
  Shell,
  TentTree,
} from 'lucide-vue-next'
import Postcard from './Postcard.vue'
import FishArt from './FishArt.vue'
import TrailItem from './TrailItem.vue'
import ShellArt from './ShellArt.vue'
import CampBadge from './CampBadge.vue'
import {
  fish,
  souvenirs,
  trip,
  place,
  shells,
  badges,
  collected,
  total,
} from './trip'

defineProps<{ active: boolean }>()
const taking = ref(false)
const pages = computed(
  () =>
    [
      {
        to: 'lake',
        title: '湖里的鱼',
        action: '去钓鱼',
        icon: Fish,
        art: FishArt,
        entries: fish,
        counts: trip.catches,
        clues: ['浅滩', '浅滩', '水草', '水草', '深水', '深水'],
        notes: [
          '一闪就溜了',
          '像剥开的橘子',
          '水草里的小豆丁',
          '春天游过来了',
          '背着一小片天',
          '偷了一身星光',
        ],
      },
      {
        to: 'hike',
        title: '山间纪念品',
        action: '去爬山',
        icon: Mountain,
        art: TrailItem,
        entries: souvenirs,
        counts: trip.finds,
        clues: ['走进松林', '路过花坡', '去溪畔找找', '登顶看日出'],
        notes: ['松鼠漏了一颗', '夹在书里正好', '摸起来凉丝丝', '早起真值了'],
      },
      {
        to: 'beach',
        title: '潮间带',
        action: '去赶海',
        icon: Shell,
        art: ShellArt,
        entries: shells.map((name) => ({ name })),
        counts: trip.shells,
        clues: ['退潮时找找', '退潮时找找', '退潮时找找', '退潮时找找'],
        notes: ['像两瓣桃花', '大海的星星', '背着家散步', '里面藏了月亮'],
      },
      {
        to: 'camp',
        title: '营地的夜晚',
        action: '去露营',
        icon: TentTree,
        art: CampBadge,
        entries: badges.map((name) => ({ name })),
        counts: trip.badges,
        clues: ['围着篝火烤', '连起五颗星', '点亮萤火灯'],
        notes: ['外焦里软', '夜空的连线', '一盏小小的灯'],
      },
    ] as const,
)
</script>

<template>
  <Postcard
    v-if="taking"
    :collected="collected"
    :total="total"
    @back="taking = false"
  />
  <div v-else class="album">
    <header>
      <h2>
        {{ collected === total ? '集齐啦！' : '山湖手记' }}
        <small>{{ collected }} / {{ total }}</small>
      </h2>
      <div class="dots" aria-hidden="true">
        <i v-for="i in total" :key="i" :class="{ filled: i <= collected }"></i>
      </div>
      <button class="record" @click="place = 'skip'">
        <Waves :size="18" /> 水漂纪录
        <b>{{ trip.throws ? trip.best + ' 跳' : '去试试' }}</b>
        <ArrowRight :size="15" />
      </button>
      <button class="photo" @click="taking = true">
        <Camera :size="18" />拍张合照
      </button>
    </header>
    <section v-for="page in pages" :key="page.to" :class="page.to">
      <h3>
        <component :is="page.icon" :size="19" /> {{ page.title }}
        <small
          >{{ page.counts.filter(Boolean).length }} /
          {{ page.entries.length }}</small
        >
        <button @click="place = page.to">
          {{ page.action }} <ArrowRight :size="15" />
        </button>
      </h3>
      <div class="cards">
        <button
          v-for="(entry, i) in page.entries"
          :key="entry.name"
          class="stamp"
          :class="{ missing: !page.counts[i] }"
          :title="page.action + ' · ' + page.clues[i]"
          @click="place = page.to"
        >
          <span class="picture">
            <component :is="page.art" :index="i" />
            <em v-if="page.counts[i]">×{{ page.counts[i] }}</em>
            <b v-else aria-label="未收集">?</b>
          </span>
          <strong>{{ entry.name }}</strong>
          <small v-if="page.counts[i]">{{ page.notes[i] }}</small>
          <small v-else
            >{{ page.to === 'lake' ? '钓点 · ' : '' }}{{ page.clues[i] }}</small
          >
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.album {
  padding: clamp(10px, 2cqw, 18px);
  border: 2px solid #394158;
  border-radius: 14px;
  box-shadow: 0 3px #394158;
  background:
    radial-gradient(#ece4cf 1px, transparent 1px) 0 0 / 14px 14px,
    #fffdfa;
}
header,
h2,
h3,
.dots {
  display: flex;
  align-items: center;
  gap: 8px;
}
header {
  flex-wrap: wrap;
  border-bottom: 2px dashed #ded4bc;
  padding-bottom: 12px;
}
h2,
h3 {
  margin: 0;
}
h2 {
  font-size: 19px;
}
h2 small {
  color: #69509d;
}
.dots {
  gap: 3px;
}
i {
  width: 10px;
  height: 13px;
  background: #ede8f8;
  border: 1px solid #c5b9df;
  border-radius: 3px;
}
.filled {
  background: #916fd2;
  border-color: #704db3;
}
.record,
.photo {
  font-size: 13px;
  margin-left: auto;
  padding: 7px 10px;
  border: 1px solid #d99066;
  border-radius: 8px;
  color: #783b29;
  background: #ffe2cc;
}
.photo {
  margin-left: 0;
  background: #eee7ff;
  color: #4a387c;
  border-color: #9c87d5;
  font-weight: bold;
}
.record:hover,
.photo:hover {
  filter: brightness(0.96);
}
.lake {
  --tint: #d7efff;
  --ink: #216286;
}
.hike {
  --tint: #e0f3c7;
  --ink: #3a6729;
  margin-top: 5px;
}
.beach {
  --tint: #fff2cc;
  --ink: #90521c;
}
.camp {
  --tint: #ebe8ff;
  --ink: #52458d;
}
h3 {
  font-size: 15px;
  padding: 7px 0 4px;
  color: var(--ink);
}
h3 button {
  margin-left: auto;
  min-height: 34px;
  font-size: 13px;
  gap: 4px;
}
h3 button:hover {
  text-decoration: underline;
}
.cards {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: clamp(7px, 1.4cqw, 12px);
}
.hike .cards,
.beach .cards {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.camp .cards {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.stamp {
  flex-direction: column;
  gap: 2px;
  background: #fff;
  padding: 5px 5px 8px;
  border-radius: 8px;
  border: 1px solid #c4b99e;
  box-shadow: 0 2px #e6decb;
  font-size: 14px;
}
.stamp:hover,
.record:hover {
  border-color: currentColor;
  transform: translateY(-2px);
}
.missing {
  border-style: dashed;
  box-shadow: none;
}
.stamp small {
  font-size: 12px;
}
.missing small {
  color: var(--ink);
}
.picture {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 68px;
  background: var(--tint);
  color: var(--ink);
  border-radius: 5px;
  margin-bottom: 3px;
}
.picture svg {
  width: min(74%, 68px);
  height: 48px;
  filter: drop-shadow(0 3px #25334420);
}
.missing svg {
  filter: brightness(0);
  opacity: 0.22;
}
.picture b {
  position: absolute;
  font: 16px var(--pixel);
}
em {
  position: absolute;
  right: 3px;
  bottom: 3px;
  padding: 0 4px;
  border-radius: 5px;
  background: #fffef2;
  font-size: 12px;
  font-weight: bold;
  font-style: normal;
}
@container (max-width: 720px) {
  .lake .cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .hike .cards,
  .beach .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width: 760px) {
  .dots i {
    width: clamp(4px, 1.3cqw, 8px);
  }
  .dots {
    margin-left: auto;
  }
  .record,
  .photo {
    padding: 5px;
    gap: 3px;
    min-height: 38px;
  }
  .record {
    flex: 1;
    min-width: 54%;
  }
  .photo {
    flex: 1;
    white-space: nowrap;
  }
}
@container (max-width: 540px) {
  .picture {
    height: 54px;
  }
  .picture svg {
    height: 40px;
  }
}
@container (max-width: 390px) {
  .record svg:last-child {
    display: none;
  }
  .lake .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .camp .stamp small {
    font-size: 11px;
  }
  .camp .stamp {
    font-size: 12px;
  }
  .dots {
    gap: 2px;
  }
  i {
    width: 7px;
  }
  h2 {
    font-size: 16px;
  }
  h3 {
    gap: 5px;
    font-size: 14px;
  }
}
</style>
