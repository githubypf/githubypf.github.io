<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import {
  ArrowUpRight,
  ChevronDown,
  RefreshCw,
  Search,
  Star,
  CalendarDays,
  Link2,
  ExternalLink,
} from 'lucide-vue-next'
import { home, cached, fetchNews, type Story } from '../horizon'
import { vContext, copyLink, type Entry } from '../context'
const props = defineProps<{ active: boolean }>()
const editions = ref(cached())
const day = ref(''),
  filter = ref('全部'),
  query = ref(''),
  expanded = ref('')
const loading = ref(false),
  failed = ref(false)
const edition = computed(
  () => editions.value.find((e) => e.date === day.value) || editions.value[0],
)
const categories = computed(() => [
  '全部',
  ...new Set(edition.value?.stories.map((s) => s.category)),
])
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (
    edition.value?.stories.filter(
      (s) =>
        (filter.value === '全部' || s.category === filter.value) &&
        [s.title, s.summary, s.source, s.category]
          .join(' ')
          .toLowerCase()
          .includes(q),
    ) || []
  )
})
function reset() {
  filter.value = '全部'
  query.value = ''
  expanded.value = ''
}
function storyMenu(s: Story): Entry[] {
  return [
    {
      label: '阅读原文',
      icon: ExternalLink,
      action: () => window.open(s.url, '_blank', 'noopener,noreferrer'),
    },
    { label: '复制原文链接', icon: Link2, action: () => copyLink(s.url) },
    {
      label: '复制日报链接',
      icon: Link2,
      action: () => copyLink(edition.value.url),
    },
  ]
}
let request: AbortController | undefined
let lastAttempt = 0
async function refresh() {
  if (loading.value) return
  loading.value = true
  lastAttempt = Date.now()
  request = new AbortController()
  const timeout = window.setTimeout(() => request?.abort(), 15000)
  try {
    editions.value = await fetchNews(request.signal)
    if (!editions.value.some((e) => e.date === day.value)) day.value = ''
    if (!categories.value.includes(filter.value)) filter.value = '全部'
    failed.value = false
  } catch {
    failed.value = true
  } finally {
    clearTimeout(timeout)
    loading.value = false
  }
}
function check() {
  if (
    props.active &&
    !document.hidden &&
    Date.now() - lastAttempt > 30 * 60 * 1000
  )
    refresh()
}
watch(() => props.active, check)
watch(
  () => edition.value?.date,
  (_date, old) => {
    if (old) reset()
  },
)
let timer: number
onMounted(() => {
  refresh()
  timer = window.setInterval(check, 60000)
  document.addEventListener('visibilitychange', check)
  window.addEventListener('online', refresh)
})
onUnmounted(() => {
  request?.abort()
  clearInterval(timer)
  document.removeEventListener('visibilitychange', check)
  window.removeEventListener('online', refresh)
})
</script>
<template>
  <div class="paper">
    <div class="mast">
      <div class="logo">
        <svg
          viewBox="0 0 42 32"
          width="46"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <path
            fill="#f3a342"
            d="M20 0h3v6h-3zM6 6h4v3h3v3H9V9H6zM33 6h4v3h-3v3h-4V9h3zM0 17h6v3H0zM36 17h6v3h-6z"
          />
          <path fill="#ff754d" d="M11 22v-6h3v-4h4V9h7v3h4v4h3v6z" />
          <path fill="#ffbf55" d="M14 22v-5h3v-3h9v3h3v5z" />
          <path fill="#294462" d="M1 22h40v3H1zM7 28h17v3H7zM27 28h7v3h-7z" />
        </svg>
        <div>
          <h2>每日新闻</h2>
          <b>HORIZON DAILY</b>
        </div>
      </div>
      <div class="actions">
        <label v-if="editions.length"
          ><CalendarDays :size="16" /><select
            aria-label="日报日期"
            v-model="day"
          >
            <option
              v-for="(e, i) in editions"
              :key="e.date"
              :value="i ? e.date : ''"
            >
              {{ e.date }}{{ i ? '' : ' · 最新' }}
            </option>
          </select></label
        >
        <button
          class="refresh"
          title="刷新新闻"
          :disabled="loading"
          @click="refresh"
        >
          <RefreshCw :class="{ spin: loading }" :size="17" />
        </button>
      </div>
    </div>
    <div v-if="failed || !edition" class="message" role="status">
      <template v-if="loading">正在读取 Horizon 中文日报…</template>
      <template v-else
        >更新失败，{{
          edition ? '当前显示本机缓存。' : '请检查网络或访问 Horizon。'
        }}
        <button @click="refresh">重试</button></template
      >
    </div>
    <template v-if="edition">
      <div class="toolbar">
        <div class="tabs">
          <button
            v-for="cat in categories"
            :key="cat"
            :aria-pressed="cat === filter"
            @click="filter = cat"
          >
            {{ cat }}
          </button>
        </div>
        <label class="search"
          ><Search :size="17" /><input
            type="search"
            v-model="query"
            placeholder="搜索本期新闻"
            aria-label="搜索本期新闻"
        /></label>
      </div>
      <div class="credits">
        <span
          >本期 {{ edition.stories.length }} 条 · 显示
          {{ results.length }} 条</span
        >
        <a :href="edition.url" target="_blank" rel="noopener noreferrer"
          >Horizon 中文日报<ArrowUpRight :size="14"
        /></a>
      </div>
      <p class="message" v-if="!results.length">
        未找到匹配的新闻。<button @click="reset">清空筛选</button>
      </p>
      <article
        v-for="(s, i) in results"
        :key="s.url + i"
        :class="{ expanded: expanded === s.url }"
      >
        <button
          class="headline"
          :aria-expanded="expanded === s.url"
          @click="expanded = expanded === s.url ? '' : s.url"
          v-context="() => storyMenu(s)"
        >
          <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="body">
            <span class="meta"
              ><span
                class="tag"
                :class="{
                  finance: s.category.includes('财经'),
                  blog: s.category.includes('博客'),
                }"
                >{{ s.category }}</span
              ><span class="source">{{ s.source }}</span
              ><span v-if="s.score" title="Horizon 评分" class="rating"
                ><Star :size="13" fill="#ffc451" />{{ s.score }}</span
              ></span
            >
            <strong>{{ s.title }}</strong>
          </span>
          <ChevronDown class="arrow" :size="18" />
        </button>
        <div v-if="expanded === s.url" class="detail">
          <p>{{ s.summary }}</p>
          <p v-for="t in s.context" :key="t">{{ t }}</p>
          <a
            :href="s.url"
            target="_blank"
            rel="noopener noreferrer"
            class="btn primary"
            >阅读原文<ArrowUpRight :size="16"
          /></a>
        </div>
      </article>
    </template>
    <footer>
      内容与评分来自
      <a :href="home" target="_blank" rel="noopener noreferrer">Horizon</a> · AI
      摘要仅供参考，请以原文为准。
    </footer>
  </div>
</template>
<style scoped>
.paper {
  --pad: clamp(14px, 4cqw, 34px);
  background: #fffdf7;
  min-height: 100%;
  padding: 0 var(--pad) 24px;
  color: #1b2b42;
}
.mast,
.actions,
.logo,
.credits,
.toolbar,
.meta,
.tabs,
.mast label,
.search,
.rating,
.credits a {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mast,
.credits,
.toolbar {
  justify-content: space-between;
}
.mast {
  padding: 21px 0 17px;
  border-bottom: 3px double #263c58;
  flex-wrap: wrap;
}
.logo {
  gap: 14px;
}
.logo h2 {
  margin: 0;
  font-size: 23px;
  letter-spacing: 3px;
  line-height: 1.3;
}
.logo b {
  font: 8px var(--pixel);
  color: #435675;
}
.mast label,
.refresh,
.search {
  border: 1px solid #c5cfda;
  border-radius: 8px;
  background: #fff;
  height: 36px;
  padding: 0 10px;
  gap: 6px;
}
select,
input {
  font-size: 13px;
  border: 0;
  padding: 0;
  box-shadow: none;
  background: none;
  min-width: 0;
}
select {
  cursor: pointer;
  font-variant-numeric: tabular-nums;
}
select:focus,
input:focus {
  box-shadow: none;
}
label:focus-within {
  outline: 2px solid #69a6eb;
}
.toolbar {
  padding: 15px 0;
  flex-wrap: wrap;
}
.tabs {
  gap: 3px;
  flex-wrap: wrap;
}
.tabs button {
  font-size: 14px;
  padding: 6px 11px;
  border-radius: 7px;
  font-weight: 600;
}
.tabs button:hover,
.refresh:hover {
  background: #e2eefb;
}
.tabs [aria-pressed='true'] {
  background: #243853;
  color: white;
}
.search {
  width: 195px;
  color: #526078;
}
.credits {
  font-size: 12px;
  color: #596a82;
  border-bottom: 1px solid #c5cfda;
  padding: 0 0 10px;
}
.credits a {
  gap: 2px;
  text-decoration: none;
}
article {
  border-bottom: 1px dashed #c9cdd5;
}
.headline {
  width: 100%;
  justify-content: flex-start;
  padding: 17px 4px;
  gap: 18px;
  text-align: left;
  user-select: none;
  -webkit-touch-callout: none;
}
.num {
  font: 13px var(--pixel);
  color: #647c96;
}
.body {
  flex: 1;
  min-width: 0;
}
.meta {
  font-size: 12px;
  gap: 10px;
  margin-bottom: 6px;
}
.source {
  color: #5e6d80;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.tag {
  background: #e2effe;
  color: #255685;
  font-weight: bold;
  padding: 1px 7px;
  border-radius: 4px;
  white-space: nowrap;
}
.finance {
  background: #d9f3e7;
  color: #137358;
}
.blog {
  background: #ede5ff;
  color: #7150ab;
}
.rating {
  gap: 4px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}
.headline strong {
  font-size: 16px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.headline:hover strong,
.expanded strong {
  color: #2161a6;
}
.expanded .arrow {
  transform: rotate(180deg);
}
.detail {
  padding: 0 30px 22px 48px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
.detail p + p {
  font-size: 14px;
  color: #4b5c72;
}
.detail a {
  font-size: 13px;
}
.message {
  margin: 20px auto;
  background: #fff0cd;
  padding: 16px;
  font-size: 14px;
  border-radius: 8px;
}
.message button {
  text-decoration: underline;
}
footer {
  padding-top: 22px;
  color: #596a82;
  font-size: 12px;
}
.spin {
  animation: rotate 1s linear infinite;
}
@keyframes rotate {
  to {
    transform: rotate(360deg);
  }
}
@container (max-width:610px) {
  .mast {
    padding-top: 14px;
  }
  .actions {
    width: 100%;
  }
  .mast label {
    flex: 1;
  }
  .toolbar {
    gap: 9px;
  }
  .search {
    width: 100%;
  }
  .tabs button {
    padding: 6px 8px;
    font-size: 13px;
  }
  .headline {
    gap: 9px;
    padding: 15px 0;
  }
  .num {
    display: none;
  }
  .headline strong {
    font-size: 15px;
  }
  .detail {
    padding: 0 0 18px;
    font-size: 14px;
  }
}
</style>
