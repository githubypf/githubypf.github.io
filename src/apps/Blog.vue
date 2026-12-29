<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { marked } from 'marked'
import {
  ArrowLeft,
  ArrowUp,
  Bookmark,
  Check,
  ChevronRight,
  Dices,
  Quote,
  QrCode,
  Search,
} from 'lucide-vue-next'
import { Star, ExternalLink, Link, Download } from 'lucide-vue-next'
import { desk, toggle } from '../desktop'
import { copyLink, vContext, type Entry } from '../context'
import StorySecret from './StorySecret.vue'
import { stories, type Story } from '../adventure'
import Books from '../blog/Books.vue'
import { useReading } from '../blog/reading'
import { launchPath } from '../navigation'
import { seedCard } from '../tools/card/handoff'
import { showQR } from '../tools/qr/request'
import { openTool } from '../system'
const onlyFavorites = ref(false)
function postUrl(slug: string) {
  return location.origin + location.pathname + '#/post/' + slug
}
function postMenu(p: (typeof posts)[number]): Entry[] {
  const url = postUrl(p.slug)
  return [
    {
      label: '在新标签页打开',
      icon: ExternalLink,
      action: () => window.open(url, '_blank', 'noopener'),
    },
    { label: '复制文章链接', icon: Link, action: () => copyLink(url) },
    { label: '文章二维码', icon: QrCode, action: () => showQR(url) },
    {
      label: desk.favorites.includes(p.slug) ? '取消收藏' : '收藏文章',
      icon: Star,
      action: () => toggle(desk.favorites, p.slug),
    },
    {
      label: '下载 Markdown',
      icon: Download,
      line: true,
      action: () => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(
          new Blob([p.text], { type: 'text/markdown;charset=utf-8' }),
        )
        a.download = decodeURIComponent(p.slug) + '.md'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      },
    },
  ]
}
const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const posts = Object.entries(files)
  .map(([file, text]) => {
    const [title, ...body] = text.trim().split('\n')
    return {
      text,
      slug: encodeURIComponent(file.split('/').pop()!.slice(0, -3)),
      title: title.replace(/^#\s*/, ''),
      date: file.split('/').pop()!.slice(0, 10),
      body: body.join('\n').trim(),
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))
const current = ref<(typeof posts)[number]>()
// Resolve a deep link before the reading watcher needs the mounted viewport.
route()
const secret = computed(() =>
  (Object.keys(stories) as Story[]).find(
    (id) => stories[id] === current.value?.slug,
  ),
)
const panel = ref<HTMLElement>()
const body = ref<HTMLElement>()
function quoteSelection() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed || !body.value) return ''
  const range = selection.getRangeAt(0)
  return body.value.contains(range.commonAncestorContainer)
    ? selection.toString().trim()
    : ''
}
let picked = ''
function makeCard() {
  if (!current.value) return
  const quote =
    picked ||
    quoteSelection() ||
    body.value?.querySelector('p')?.innerText ||
    current.value.title
  picked = ''
  seedCard(quote, '《' + current.value.title + '》')
  openTool('card')
}
const { marks, size, progress, temporary, finish, top } = useReading(
  panel,
  current,
  posts,
)
const completed = computed(
  () => posts.filter((p) => marks[p.slug]?.finished).length,
)
const resume = computed(
  () =>
    posts
      .filter((p) => marks[p.slug]?.percent && !marks[p.slug].finished)
      .sort((a, b) => marks[b.slug].updated - marks[a.slug].updated)[0],
)
const html = computed(() =>
  current.value ? marked.parse(current.value.body) : '',
)
function route() {
  current.value = posts.find((p) => '#/post/' + p.slug === location.hash)
}
// Keep the article open behind the activity. Modified clicks still open a link.
function tryActivity(event: MouseEvent) {
  if (
    event.button ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey ||
    !(event.target instanceof Element)
  )
    return
  const hash = event.target.closest('a')?.getAttribute('href')
  if (hash?.startsWith('#/app/') && launchPath(hash)) event.preventDefault()
}
function back() {
  history.replaceState(null, '', location.pathname + location.search)
  current.value = undefined
}
onMounted(() => window.addEventListener('hashchange', route))
onUnmounted(() => window.removeEventListener('hashchange', route))
const query = ref('')
const list = computed(() =>
  posts.filter(
    (p) =>
      (!onlyFavorites.value || desk.favorites.includes(p.slug)) &&
      (p.title + p.body).toLowerCase().includes(query.value.toLowerCase()),
  ),
)
function randomPost() {
  const options = current.value
    ? posts.filter((p) => p.slug !== current.value?.slug)
    : list.value
  if (options.length)
    location.hash =
      '#/post/' + options[Math.floor(Math.random() * options.length)].slug
}
</script>
<template>
  <div class="journal" ref="panel">
    <article v-if="current" :key="current.slug">
      <div class="reader">
        <button class="back" aria-label="返回文章" @click="back">
          <ArrowLeft :size="17" /><span class="return-label">返回文章</span>
        </button>
        <span class="meter">{{ progress }}%</span>
        <button
          aria-label="缩小字号"
          title="缩小字号"
          :disabled="size === 15"
          @click="size -= 2"
        >
          A−
        </button>
        <button
          aria-label="放大字号"
          title="放大字号"
          :disabled="size === 21"
          @click="size += 2"
        >
          A+
        </button>
        <button
          :aria-label="
            desk.favorites.includes(current.slug) ? '取消收藏' : '收藏文章'
          "
          title="收藏文章"
          :aria-pressed="desk.favorites.includes(current.slug)"
          @click="toggle(desk.favorites, current.slug)"
        >
          <Star
            :size="18"
            :fill="desk.favorites.includes(current.slug) ? '#ffcd54' : 'none'"
          />
        </button>
        <button
          @click="copyLink(postUrl(current.slug))"
          aria-label="复制链接"
          title="复制链接"
        >
          <Link :size="16" /><span>复制链接</span>
        </button>
        <button
          title="用手机扫码阅读"
          aria-label="文章二维码"
          @click="showQR(postUrl(current.slug))"
        >
          <QrCode :size="17" />
        </button>
        <button
          class="quote"
          title="选中一段文字做卡片，未选时使用首段"
          aria-label="摘句做卡片"
          @pointerdown="picked = quoteSelection()"
          @pointercancel="picked = ''"
          @keydown="picked = ''"
          @mousedown.prevent
          @click="makeCard"
        >
          <Quote :size="17" /><span>摘句做卡片</span>
        </button>
        <i :style="{ width: progress + '%' }"></i>
      </div>
      <div class="page" :style="{ fontSize: size + 'px' }">
        <small>{{ current.date }}</small>
        <h1>{{ current.title }}</h1>
        <div
          ref="body"
          class="prose"
          :class="{ 'pixel-text': secret === 'heart' }"
          @click="tryActivity"
          v-html="html"
        ></div>
        <StorySecret v-if="secret" :key="secret" :kind="secret" />
        <div class="last">
          <button :disabled="marks[current.slug]?.finished" @click="finish">
            <Check :size="16" />{{
              marks[current.slug]?.finished ? '已读完' : '标记读完'
            }}
          </button>
          <button v-if="posts.length > 1" @click="randomPost">
            <Dices :size="16" />换一篇
          </button>
          <button aria-label="回到开头" title="回到开头" @click="top">
            <ArrowUp :size="17" />
          </button>
        </div>
      </div>
    </article>
    <div v-else class="shelf">
      <header>
        <Books class="books" />
        <div>
          <h2>我的文章</h2>
          <small>共 {{ posts.length }} 篇 · 读完 {{ completed }} 篇</small>
        </div>
        <button
          class="btn primary"
          @click="randomPost"
          :disabled="!list.length"
        >
          <Dices :size="17" />随便读一篇
        </button>
      </header>
      <div class="filters">
        <label
          ><Search :size="17" /><input
            type="search"
            aria-label="搜索标题或正文"
            placeholder="搜索标题或正文"
            v-model="query"
        /></label>
        <button
          @click="onlyFavorites = !onlyFavorites"
          :aria-pressed="onlyFavorites"
        >
          <Star :fill="onlyFavorites ? '#ffcd54' : 'none'" :size="16" />收藏 ({{
            desk.favorites.length
          }})
        </button>
      </div>
      <a
        v-if="resume && !query && !onlyFavorites"
        class="resume"
        :href="'#/post/' + resume.slug"
      >
        <Bookmark :size="16" fill="#89bfaf" />继续阅读
        <span>{{ resume.title }}</span><b>{{ marks[resume.slug].percent }}%</b
        ><ChevronRight :size="15" />
      </a>
      <div v-for="p in list" :key="p.slug" class="shelf-item">
        <a
          class="post"
          v-context="() => postMenu(p)"
          :href="'#/post/' + p.slug"
        >
          <div>
            <small>
              {{ p.date }}
              <span v-if="marks[p.slug]?.finished" class="read"
                ><Check :size="13" />已读完</span
              >
              <span v-else-if="marks[p.slug]?.percent" class="read"
                >读到 {{ marks[p.slug].percent }}%</span
              >
            </small>
            <h3>{{ p.title }}</h3>
            <span>{{ p.body.split('\n')[0] }}</span>
          </div>
          <ChevronRight class="chevron" :size="17" />
        </a>
        <button
          class="star"
          :aria-label="
            (desk.favorites.includes(p.slug) ? '取消收藏' : '收藏文章') +
            ' ' +
            p.title
          "
          :aria-pressed="desk.favorites.includes(p.slug)"
          @click="toggle(desk.favorites, p.slug)"
        >
          <Star
            :size="19"
            :fill="desk.favorites.includes(p.slug) ? '#ffcd54' : 'none'"
          />
        </button>
      </div>
      <p v-if="!list.length" class="empty">
        {{
          onlyFavorites && !query
            ? '点文章旁的星星，把喜欢的篇章留在这里。'
            : '没有找到匹配的文章'
        }}
      </p>
    </div>
    <p v-if="temporary" class="empty" role="status">
      当前浏览器无法保存阅读进度。
    </p>
  </div>
</template>
<style scoped>
.journal {
  color: #22314b;
}
.shelf,
.page {
  max-width: 760px;
  margin: auto;
  padding: clamp(14px, 3cqw, 22px);
}
header,
.filters,
.reader,
.post,
.shelf-item,
.resume,
.last,
.post small,
.read {
  display: flex;
  align-items: center;
  gap: 10px;
}
header {
  margin-bottom: 14px;
}
.books {
  width: 48px;
}
h2 {
  font-size: 21px;
  margin: 0;
}
header .btn {
  font-size: 14px;
  margin-left: auto;
}
.filters {
  margin-bottom: 10px;
}
.filters label {
  position: relative;
  flex: 1;
}
.filters label svg {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: #516583;
}
input {
  padding: 7px 30px 7px 36px;
  font-size: 14px;
}
.filters button {
  border: 1px solid #b7c8dc;
  background: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  min-height: 37px;
}
.filters [aria-pressed='true'] {
  background: #ffefb9;
  border-color: #bc8d3f;
}
.resume {
  background: #dcf4ea;
  color: #20554c;
  text-decoration: none;
  padding: 10px;
  font-size: 14px;
  font-weight: bold;
  border-radius: 9px;
  margin-bottom: 9px;
  gap: 6px;
}
.resume span,
.post div > span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.resume span {
  flex: 1;
  font-weight: normal;
}
.resume:hover {
  background: #c9efdf;
}
.shelf-item {
  border-top: 1px dashed #b6c4d6;
  gap: 3px;
}
.post {
  flex: 1;
  min-width: 0;
  justify-content: space-between;
  text-decoration: none;
  color: inherit;
  padding: 9px 0;
}
.post div {
  min-width: 0;
}
.chevron {
  flex: none;
}
.post div > span {
  display: block;
  color: #546782;
  font-size: 14px;
}
.post:hover {
  color: #2463aa;
}
.star,
.reader button,
.last button {
  min-width: 36px;
  min-height: 36px;
  gap: 4px;
  border-radius: 8px;
  padding: 0 6px;
}
.star:hover,
.reader button:hover,
.last button:hover {
  background: #dbe9fa;
}
.read {
  gap: 3px;
  font-size: 12px;
  color: #226c5c;
}
h3 {
  margin: 2px 0;
  font-size: 17px;
}
.empty {
  text-align: center;
  font-size: 14px;
  color: #496080;
  margin: 28px 0;
}
.reader {
  gap: 3px;
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 6px clamp(8px, 2.4cqw, 18px);
  border-bottom: 3px solid #dfe8f3;
  background: #f7f9ff;
  font-size: 14px;
  font-weight: 600;
}
.reader i {
  position: absolute;
  height: 3px;
  bottom: -3px;
  left: 0;
  background: #4ea48a;
}
.reader .quote {
  background: #ffe5cf;
  color: #733628;
}
.reader .quote:hover {
  background: #ffd0ad;
}
@container (max-width: 610px) {
  .reader button:not(.back) span {
    display: none;
  }
}
@container (max-width: 370px) {
  .reader {
    gap: 1px;
    padding-inline: 5px;
  }
}
@container (max-width: 303px) {
  .meter {
    display: none;
  }
  .reader {
    justify-content: space-between;
  }
}
.meter {
  font-weight: normal;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: #456681;
  margin-right: auto;
}
.page {
  line-height: 1.9;
  max-width: 706px;
  overflow-wrap: anywhere;
}
.page h1 {
  font-size: clamp(23px, 4cqw, 29px);
  line-height: 1.45;
  margin: 6px 0 20px;
}
.last {
  margin-top: 24px;
  padding-top: 12px;
  border-top: 1px dashed #b6c4d6;
  font-size: 14px;
  justify-content: space-between;
}
.last button:disabled {
  opacity: 1;
  color: #226c5c;
}
article :deep(h2) {
  margin: 24px 0 8px;
  font-size: 1.15em;
}
article :deep(img) {
  max-width: 100%;
}
article :deep(pre) {
  overflow: auto;
  line-height: 1.5;
  background: #202941;
  color: white;
  padding: 15px;
  border-radius: 8px;
}
.pixel-text :deep(pre) {
  line-height: 1.08;
  text-align: center;
  color: #ff9eae;
  letter-spacing: 0.47em;
  font-weight: bold;
}
.pixel-text :deep(code) {
  font-family: Consolas, monospace;
}
@container (max-width:500px) {
  h3 {
    font-size: 16px;
    text-wrap: balance;
  }
  .reader button span,
  .chevron {
    display: none;
  }
  .books {
    width: 37px;
  }
  .reader button {
    min-width: 32px;
    padding: 0 4px;
  }
  header {
    gap: 7px;
  }
  h2 {
    font-size: 18px;
  }
  header .btn {
    padding: 7px;
    font-size: 13px;
    gap: 4px;
  }
  .filters button {
    padding: 5px 8px;
  }
  input {
    padding-right: 7px;
  }
  .post div > span,
  .resume {
    font-size: 13px;
  }
  .last {
    gap: 4px;
    font-size: 13px;
  }
}
</style>
