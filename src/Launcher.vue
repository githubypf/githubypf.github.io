<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { Search, X } from 'lucide-vue-next'
import { apps, openApp, windows, activityLinks, openActivity } from './system'
import { appMenu } from './desktop'
import { vContext } from './context'
import { goOut, type Place } from './outing/trip'
import { visitFlowers, visitGarden } from './adventure'
import { openScenery } from './scenery'
import { visitFair } from './fair/ticket'

const props = defineProps<{ search: boolean }>()
const emit = defineEmits<{ close: [] }>()
type Item = {
  id: string
  icon: string
  title: string
  words?: string
  run?: () => void
}
const categories = [
  {
    title: '个人空间',
    ids: ['about', 'blog', 'photos', 'guestbook', 'news', 'journal'],
  },
  {
    title: '游戏和伙伴',
    ids: [
      'outing',
      'games',
      'fair',
      'wardrobe',
      'kitchen',
      'aquarium',
      'puzzle',
      'treasure',
    ],
  },
  { title: '日常工具', ids: ['tools', 'studio', 'note', 'music', 'focus'] },
]
const other = apps.filter((a) => !categories.some((c) => c.ids.includes(a.id)))
const groups = [
  ...categories.map((c) => ({
    title: c.title,
    items: c.ids.flatMap((id) => apps.filter((a) => a.id === id)),
  })),
  { title: '更多', items: other },
]
const aliases: Record<string, string> = {
  focus: '学习 工作 番茄钟 时间 计时器 倒计时',
  journal: '日记 心情 记录',
  blog: '书架 博客 文章 阅读',
  studio: '图片像素化',
  kitchen: '料理 做菜 菜谱 烹饪',
  aquarium: '鱼缸 喂鱼 养鱼',
  photos: '相册 照片',
  tools: 'json base64 时间戳 字数 颜色 编码',
  news: '热点 热榜 资讯',
  music: '听歌 播放器',
  note: '笔记 备忘录',
  games: '游戏 街机 找色 翻牌 贪吃蛇 地鼠 井字棋 星灯',
  cabin: '小猫 小狗 桌宠 装饰 养猫 养狗 橘子 豆包',
  wardrobe: '穿衣 搭配 换装 礼物 装扮 饰品 小猫 小狗 桌宠',
  birds: '拍照 摄影 找鸟',
  settings: '偏好 壁纸 换背景 花田 海湾 昼夜',
}
const routes: Partial<Record<Place, string>> = {
  lake: '湖边钓鱼',
  hike: '爬山远足',
  beach: '沙滩赶海',
  skip: '打水漂',
  camp: '露营 烤棉花糖',
  mail: '旅行邮局 来信',
  birds: '观鸟小径',
  cabin: '伙伴小屋',
  album: '图鉴 合照',
}
const shortcuts: Item[] = [
  {
    id: 'scoop',
    title: '捞金鱼',
    words: '抓鱼 纸网',
    icon: 'fair',
    run: () => visitFair('scoop'),
  },
  {
    id: 'ice',
    title: '甜品摊',
    words: '刨冰 甜点 冰淇淋',
    icon: 'fair',
    run: () => visitFair('ice'),
  },
  {
    id: 'sky',
    title: '湖上烟花',
    words: '放烟花 烟火',
    icon: 'fair',
    run: () => visitFair('sky'),
  },
  {
    id: 'scenery',
    title: '风景时钟',
    words: '动态壁纸 屏保 花田 海湾 休息',
    icon: 'outing',
    run: openScenery,
  },
  ...activityLinks.map((link) => ({
    title: link.title,
    icon: link.app,
    id: link.id,
    words: link.words,
    run: () => openActivity(link),
  })),
  { id: 'garden', title: '晴天菜园', icon: 'games', run: () => visitGarden() },
  {
    id: 'flowers',
    title: '蝴蝶花圃',
    words: '种花 养花 拍照',
    icon: 'games',
    run: visitFlowers,
  },
  ...Object.entries(routes).map(([id, title]) => ({
    id,
    title,
    icon: id === 'mail' ? 'letter' : 'outing',
    run: () => goOut(id as Place),
  })),
]
const query = ref('')
const box = ref<HTMLInputElement>()
const list = ref<HTMLElement>()
const cursor = ref(0)
function clearSearch() {
  query.value = ''
  box.value?.focus()
}
const results = computed<Item[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return apps
  const matches = (a: Item) =>
    (a.title + ' ' + a.id + ' ' + (a.words || aliases[a.id] || ''))
      .toLowerCase()
      .includes(q)
  return [...apps, ...shortcuts].filter(matches)
})
function pick(item: Item | undefined) {
  if (!item) return
  emit('close')
  if (item.run) item.run()
  else openApp(item.id)
}
function move(direction: number) {
  const n = results.value.length
  if (!n) return
  cursor.value = (cursor.value + direction + n) % n
  nextTick(() =>
    list.value
      ?.querySelector('.selected')
      ?.scrollIntoView({ block: 'nearest' }),
  )
}
watch(query, () => {
  cursor.value = 0
  list.value?.scrollTo(0, 0)
})
onMounted(() => {
  if (props.search) box.value?.focus()
})
</script>
<template>
  <aside class="menu" :class="search ? 'search' : 'apps'" @pointerdown.stop>
    <div class="searchbox">
      <Search :size="17" />
      <input
        ref="box"
        v-model="query"
        aria-label="搜索应用和玩法"
        placeholder="搜索应用和玩法…"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter="!$event.isComposing && pick(results[cursor])"
      />
      <button v-if="query" aria-label="清空搜索" @click="clearSearch">
        <X :size="16" />
      </button>
      <kbd v-else>Ctrl K</kbd>
    </div>
    <div v-if="search || query" class="results" ref="list">
      <button
        v-for="(app, i) in results"
        :key="app.id"
        :class="{ selected: i === cursor }"
        @click="pick(app)"
        v-context="() => (app.run ? [] : appMenu(app.id))"
      >
        <Pixel :name="app.icon" />{{ app.title
        }}<small v-if="app.run">直达</small>
      </button>
      <p v-if="!results.length">没有找到，试试「钓鱼」或「日记」。</p>
    </div>
    <template v-else>
      <section v-for="group in groups" :key="group.title">
        <h4>{{ group.title }}</h4>
        <button
          v-for="a in group.items"
          :key="a.id"
          :data-launch="a.id"
          @click="pick(a)"
          v-context="() => appMenu(a.id)"
        >
          <Pixel :name="a.icon" />{{ a.title
          }}<i v-if="windows[a.id]" aria-label="运行中"></i>
        </button>
      </section>
    </template>
  </aside>
</template>
<style scoped>
.menu.apps {
  width: min(402px, calc(100vw - 24px));
  padding: 12px;
}
.menu.search {
  max-height: 80dvh;
}
.searchbox {
  position: relative;
  display: flex;
  align-items: center;
}
.searchbox > svg {
  position: absolute;
  left: 11px;
  pointer-events: none;
  color: #4f657c;
}
.searchbox input {
  margin: 0;
  padding: 9px 58px 9px 36px;
  font-size: 14px;
}
.searchbox kbd,
.searchbox button {
  position: absolute;
  right: 9px;
  background: #edf3fc;
  border-radius: 4px;
  padding: 4px;
  width: auto;
  color: #53617b;
  font-size: 12px;
}
section {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 4px;
}
h4 {
  grid-column: span 2;
  color: #435575;
  margin: 10px 0 3px;
  padding-inline: 8px;
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
}
h4:after {
  content: '';
  height: 1px;
  flex: 1;
  background: #5c75864d;
}
.menu button {
  gap: 9px;
  font-size: 14px;
  padding: 6px 8px;
  white-space: nowrap;
  font-weight: 600;
}
.menu .pixel {
  width: 26px;
}
.results {
  margin-top: 8px;
  max-height: min(460px, 57dvh);
  overflow: auto;
  overscroll-behavior: contain;
}
.results p {
  font-size: 13px;
  text-align: center;
}
.results small {
  margin-left: auto;
}
.menu button.selected {
  background: #a7cef691;
}
i {
  margin-left: auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2860a2;
}
@media (max-width: 370px) {
  .menu.apps {
    padding: 9px;
  }
  .menu button {
    font-size: 13px;
    gap: 5px;
    padding: 7px 4px;
  }
  .menu .pixel {
    width: 22px;
  }
}
@media (max-width: 699px) {
  .searchbox kbd {
    display: none;
  }
}
</style>
