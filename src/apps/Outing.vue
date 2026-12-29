<script setup lang="ts">
import { ref, watch, defineAsyncComponent } from 'vue'
import {
  Fish,
  Map,
  TentTree,
  Shell,
  Mountain,
  Waves,
  PawPrint,
  BookOpen,
  Heart,
  Cookie,
  ChevronRight,
  ArrowLeftRight,
} from 'lucide-vue-next'
import Lake from '../outing/Lake.vue'
import Island from '../outing/Island.vue'
import Camp from '../outing/Camp.vue'
import Beach from '../outing/Beach.vue'
import { followSky } from '../outing/weather'
import Hike from '../outing/Hike.vue'
import Skipping from '../outing/Skipping.vue'
import Cabin from '../outing/Cabin.vue'
import Album from '../outing/Album.vue'
import Buddy from '../outing/Buddy.vue'
import {
  place,
  buddyName,
  affection,
  rank,
  isDog,
  mailReady,
  chooseBuddy,
  transient,
  trip,
  type Place,
} from '../outing/trip'
defineProps<{ active: boolean }>()
followSky()
const Letters = defineAsyncComponent(() => import('../outing/Letters.vue'))
const Birds = defineAsyncComponent(() => import('../outing/birds/Birds.vue'))
const tabs = [
  { id: 'map', label: '地图', icon: Map, component: Island },
  { id: 'lake', label: '钓鱼', icon: Fish, component: Lake },
  { id: 'hike', label: '爬山', icon: Mountain, component: Hike },
  { id: 'skip', label: '水漂', icon: Waves, component: Skipping },
  { id: 'beach', label: '赶海', icon: Shell, component: Beach },
  { id: 'camp', label: '露营', icon: TentTree, component: Camp },
  { id: 'cabin', label: '小屋', icon: PawPrint, component: Cabin },
  { id: 'album', label: '图鉴', icon: BookOpen, component: Album },
] as const
const visited = ref(new Set<Place>([place.value]))
const frame = ref<HTMLElement>()
watch(place, (id) => {
  visited.value.add(id)
  frame.value?.parentElement?.scrollTo(0, 0)
})
</script>
<template>
  <div ref="frame" class="outdoors">
    <div class="trip-top">
      <nav aria-label="山湖假日">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :data-to="tab.id"
          :class="{ unread: tab.id === 'map' && mailReady }"
          :aria-pressed="place === tab.id"
          @click="place = tab.id"
        >
          <component :is="tab.icon" :size="19" />{{ tab.label }}
        </button>
      </nav>
      <button
        class="switch-buddy"
        @click="chooseBuddy(isDog ? 'cat' : 'dog')"
        :title="isDog ? '换小猫同行' : '换小狗同行'"
        :aria-label="isDog ? '换小猫同行' : '换小狗同行'"
      >
        <Buddy :key="trip.buddy" />
        <span
          >{{ buddyName
          }}<small
            ><Heart :size="12" fill="#ff7980" color="#bc414f" />{{
              affection
            }}</small
          ></span
        >
        <ArrowLeftRight :size="15" />
      </button>
    </div>
    <div v-if="transient" class="lost" role="status">
      当前浏览器无法保存出游进度，请勿刷新。
    </div>
    <template v-for="tab in tabs" :key="tab.id">
      <component
        v-if="visited.has(tab.id)"
        v-show="place === tab.id"
        :is="tab.component"
        :active="active && place === tab.id"
      />
    </template>
    <Letters v-if="place === 'mail'" />
    <Birds
      v-if="visited.has('birds')"
      v-show="place === 'birds'"
      :active="active && place === 'birds'"
    />
    <button
      v-if="
        place !== 'cabin' &&
        place !== 'album' &&
        place !== 'map' &&
        place !== 'mail'
      "
      class="homeward"
      @click="place = 'cabin'"
    >
      <Buddy />
      <span>
        <b>{{ buddyName }} · {{ rank }}</b>
        <small>
          <Heart :size="14" fill="#ff7980" color="#bc414f" />{{ affection }}
          <Cookie :size="15" fill="#ffd585" color="#a25931" />饼干 ×
          {{ trip.treats }}
        </small>
      </span>
      回小屋<ChevronRight :size="16" />
    </button>
  </div>
</template>
<style scoped>
.outdoors {
  min-height: 100%;
  padding: 0 clamp(12px, 2.4cqw, 20px) 18px;
  background: #fff9e9;
  color: #253344;
  user-select: none;
  touch-action: manipulation;
}
.outdoors > * {
  max-width: 860px;
  margin-inline: auto;
}
.trip-top,
nav,
nav button,
.switch-buddy small,
.switch-buddy {
  display: flex;
  align-items: center;
}
.trip-top {
  justify-content: space-between;
  gap: 8px;
  padding: 13px 0 15px;
}
nav {
  gap: clamp(4px, 0.75cqw, 8px);
  flex: 1;
}
nav button {
  height: 40px;
  padding: 0 3px;
  flex: 1;
  gap: 4px;
  white-space: nowrap;
  font-size: 14px;
  font-weight: bold;
  border: 2px solid #293447;
  border-radius: 11px;
  box-shadow: 0 3px #293447;
  background: #fffef9;
}
nav button:hover,
.switch-buddy:hover {
  background: #ffeeb7;
}
.unread {
  position: relative;
}
.unread::after {
  content: '';
  position: absolute;
  right: -4px;
  top: -5px;
  width: 9px;
  height: 9px;
  background: #ff5959;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px #772b25;
}
nav button[aria-pressed='true'] {
  background: #92d8ff;
  transform: translateY(2px);
  box-shadow: 0 1px #293447;
}
nav button:is([data-to='hike'], [data-to='map'])[aria-pressed='true'] {
  background: #b9e889;
}
nav button:is([data-to='skip'], [data-to='camp'])[aria-pressed='true'] {
  background: #ffbc9b;
}
nav button:is([data-to='cabin'], [data-to='beach'])[aria-pressed='true'] {
  background: #ffdc85;
}
nav button[data-to='album'][aria-pressed='true'] {
  background: #dbd0ff;
}
.switch-buddy {
  min-width: 0;
  font-size: 14px;
  font-weight: bold;
  text-align: left;
  gap: 6px;
  border-radius: 10px;
  padding: 4px 8px;
  line-height: 1.28;
}
.switch-buddy span:not(.buddy) {
  max-width: 5em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.switch-buddy small {
  font-weight: bold;
  font-size: 12px;
  gap: 3px;
  margin-top: 3px;
}
.switch-buddy .buddy {
  width: 37px;
  flex-shrink: 0;
}
.lost {
  font-size: 13px;
  color: #a93a2a;
  margin-bottom: 8px;
}
.homeward {
  display: none;
}
@container (max-width:740px) {
  .homeward {
    display: flex;
    align-items: center;
    width: 100%;
    margin-top: 24px;
    padding: 16px 3px 8px;
    border-top: 2px dashed #e2d3b4;
    font-weight: bold;
    font-size: 13px;
    color: #88511d;
  }
  .homeward .buddy {
    width: 43px;
    margin-right: 10px;
  }
  .homeward > span:not(.buddy) {
    flex: 1;
    min-width: 0;
    text-align: left;
    color: #293447;
  }
  .homeward b {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .homeward small {
    display: flex;
    align-items: center;
    font-size: 12px;
    gap: 4px;
    margin-top: 5px;
  }
  .homeward small svg + svg {
    margin-left: 9px;
  }
  .trip-top {
    padding: 10px 0 14px;
    gap: 4px;
  }
  nav {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(4px, 1.7cqw, 10px);
    row-gap: 8px;
  }
  nav button {
    flex: 1;
    padding: 0 2px;
    gap: 3px;
    font-size: 12px;
    height: 36px;
    min-width: 0;
  }
  .switch-buddy {
    gap: 0;
    flex-direction: column;
    padding: 0 4px;
    position: relative;
  }
  .switch-buddy > svg {
    width: 12px;
    position: absolute;
    bottom: 0;
    right: 0;
  }
  .switch-buddy .buddy {
    width: 32px;
  }
  .switch-buddy span:not(.buddy) {
    max-width: 52px;
    font-size: 11px;
    padding-right: 10px;
  }
  .switch-buddy small {
    justify-content: center;
  }
}
@container (max-width:350px) {
  nav button svg {
    width: 15px;
  }
  nav button {
    gap: 1px;
  }
  .switch-buddy {
    max-width: 47px;
  }
}
</style>
