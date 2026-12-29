<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { Search, X, Check, LayoutGrid } from 'lucide-vue-next'
import { apps, openApp, windows } from './system'
import { appMenu, desk, onDesktop, toggleShortcut } from './desktop'
import { vContext } from './context'
import { shortcuts } from './navigation'
import { useToolPins } from './tools/pins'

const props = defineProps<{ search: boolean }>()
const emit = defineEmits<{ close: [] }>()
type Item = {
  id: string
  icon: string
  title: string
  words?: string
  article?: boolean
  starred?: boolean
  run?: () => void
}
const categories = [
  {
    title: '个人空间',
    ids: ['about', 'blog', 'photos', 'guestbook', 'news', 'journal'],
  },
  {
    title: '日常工具',
    ids: [
      'tools',
      'tasks',
      'dates',
      'focus',
      'studio',
      'note',
      'music',
      'terminal',
    ],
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
  dates: '生日 纪念日 倒数日 倒计时 重要日期 计算天数 周年 纪念卡',
  tasks: '计划 待办 todo 事项 任务 提醒',
  focus: '学习 工作 番茄钟 时间 计时器 倒计时',
  journal: '日记 心情 记录',
  blog: '书架 博客 文章 阅读',
  studio: '图片工坊',
  kitchen: '料理 做菜 菜谱 烹饪',
  aquarium: '鱼缸 喂鱼 养鱼',
  photos: '相册 照片',
  tools: '实用工具',
  news: '热点 热榜 资讯',
  music: '听歌 播放器',
  note: '笔记 备忘录',
  games: '游戏 街机 找色 翻牌 贪吃蛇 地鼠 井字棋 星灯',
  cabin: '小猫 小狗 桌宠 装饰 养猫 养狗 橘子 豆包',
  wardrobe: '穿衣 搭配 换装 礼物 装扮 饰品 小猫 小狗 桌宠',
  birds: '拍照 摄影 找鸟',
  settings: '偏好 壁纸 换背景 花田 海湾 昼夜',
}
const query = ref('')
const editing = ref(false)
const articles = ref<Item[]>([])
const tools = shortcuts.filter(
  (item) => item.parent === 'tools' || item.parent === 'studio',
)
const { pins } = useToolPins(tools.map((item) => item.id))
const favorites = computed(() =>
  tools
    .filter((item) => pins.has(item.id))
    .sort((a, b) => pins.get(b.id)! - pins.get(a.id)!)
    .map((item) => ({ ...item, starred: true })),
)
const searchingPosts = ref(false)
const postsUnavailable = ref(false)
async function loadArticles() {
  if (searchingPosts.value || articles.value.length) return
  searchingPosts.value = true
  postsUnavailable.value = false
  try {
    const { posts } = await import('./blog/posts')
    articles.value = posts.map((post) => ({
      id: 'post-' + post.slug,
      icon: 'folder',
      title: post.title,
      article: true,
      words: post.date + ' ' + post.body,
      run() {
        const path = '#/post/' + post.slug
        if (location.hash === path) openApp('blog')
        else location.hash = path
      },
    }))
  } catch {
    postsUnavailable.value = true
  } finally {
    searchingPosts.value = false
  }
}
const box = ref<HTMLInputElement>()
const list = ref<HTMLElement>()
const cursor = ref(0)
function clearSearch() {
  query.value = ''
  box.value?.focus()
}
const results = computed<Item[]>(() => {
  const q = query.value.normalize('NFKC').trim().toLowerCase()
  if (!q) return [...favorites.value, ...apps]
  const terms = q.split(/\s+/)
  const matches = (a: Item) => {
    const text = [a.title, a.id, a.words, aliases[a.id]]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase()
    return terms.every((term) => text.includes(term))
  }
  const rank = (a: Item) => {
    const title = a.title.normalize('NFKC').toLowerCase()
    if (title === q) return 0
    if (title.includes(q)) return 1
    return terms.every((term) => title.includes(term)) ? 2 : 3
  }
  return [...apps, ...shortcuts, ...articles.value]
    .filter(matches)
    .sort((a, b) => rank(a) - rank(b))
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
  if (query.value.trim()) void loadArticles()
  cursor.value = 0
  list.value?.scrollTo(0, 0)
})
onMounted(() => {
  void loadArticles()
  if (props.search) box.value?.focus()
})
</script>
<template>
  <aside class="menu" :class="search ? 'search' : 'apps'" @pointerdown.stop>
    <div class="head">
      <div class="searchbox" v-if="!editing">
        <Search :size="17" />
        <input
          ref="box"
          v-model="query"
          aria-label="搜索应用、工具和文章"
          placeholder="搜应用、工具或文章…"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter="
            !$event.isComposing && (search || query) && pick(results[cursor])
          "
        />
        <button v-if="query" aria-label="清空搜索" @click="clearSearch">
          <X :size="16" />
        </button>
        <kbd v-else>Ctrl K</kbd>
      </div>
      <div v-if="!search && !query" class="organize">
        <small v-if="editing">{{
          desk.icons
            ? '桌面已选 ' + apps.filter(onDesktop).length + ' 项'
            : '桌面图标已隐藏'
        }}</small>
        <small v-else>全部应用</small>
        <button
          class="edit"
          :aria-pressed="editing"
          @click="editing = !editing"
        >
          <Check v-if="editing" :size="15" /><LayoutGrid v-else :size="15" />
          {{ editing ? '完成' : '整理桌面' }}
        </button>
      </div>
    </div>
    <div v-if="search || query" class="results" ref="list">
      <button
        v-for="(app, i) in results"
        :key="app.id"
        :class="{ selected: i === cursor }"
        @click="pick(app)"
        v-context="() => (app.run ? [] : appMenu(app.id))"
      >
        <Pixel :name="app.icon" /><span>{{ app.title }}</span
        ><small v-if="app.run" :class="{ starred: app.starred }">{{
          app.article ? '文章' : app.starred ? '★ 星标' : '直达'
        }}</small>
      </button>
      <p v-if="query && searchingPosts">正在查找文章…</p>
      <p v-else-if="query && postsUnavailable">
        文章暂时无法加载，请检查网络。
      </p>
      <p v-else-if="!results.length">没有找到，试试「生日」或「拼贴」。</p>
    </div>
    <template v-else>
      <section v-for="group in groups" :key="group.title">
        <h4>{{ group.title }}</h4>
        <button
          v-for="a in group.items"
          :key="a.id"
          :data-launch="a.id"
          :aria-pressed="editing ? onDesktop(a) : undefined"
          @click="editing ? toggleShortcut(a) : pick(a)"
          v-context="() => (editing ? [] : appMenu(a.id))"
        >
          <Pixel :name="a.icon" />{{ a.title
          }}<span v-if="editing" class="check"
            ><Check v-if="onDesktop(a)" :size="13" :stroke-width="3" /></span
          ><i v-else-if="windows[a.id]" aria-label="运行中"></i>
        </button>
      </section>
    </template>
  </aside>
</template>
<style scoped>
.menu.apps {
  width: min(402px, calc(100vw - 24px));
  padding: 0 12px 12px;
}
.apps .head {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 12px 0 5px;
  background: #e9f4ff;
}
.organize {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 7px 3px 0;
  gap: 4px;
}
.organize:first-child {
  margin-top: 0;
}
.menu .organize .edit {
  width: auto;
  font-size: 13px;
  padding: 5px 9px;
  gap: 4px;
  color: #224974;
  background: #d3e6fb;
}
.menu .edit:hover {
  background: #badbff;
}
section button[aria-pressed='true'] {
  background: #d3ecdf;
}
.check {
  display: grid;
  place-items: center;
  margin-left: auto;
  width: 16px;
  height: 16px;
  flex: none;
  border: 1px solid #879bb7;
  border-radius: 5px;
}
[aria-pressed='true'] .check {
  color: white;
  background: #237255;
  border-color: #237255;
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
.results .starred {
  color: #80501a;
  background: #ffedb9;
  border-radius: 5px;
  padding: 1px 5px;
}
.results span {
  overflow: hidden;
  text-overflow: ellipsis;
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
    padding: 0 7px 9px;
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
@media (max-width: 330px) {
  .menu section button[aria-pressed] {
    font-size: 12px;
    gap: 3px;
  }
}
@media (max-width: 699px) {
  .searchbox kbd {
    display: none;
  }
}
</style>
