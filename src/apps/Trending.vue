<script setup lang="ts">
import { computed, ref, onUnmounted, watch } from 'vue'
import { ArrowUpRight, RefreshCw, Star } from 'lucide-vue-next'
import { toast } from '../context'
const props = defineProps<{ active: boolean }>()
type Repo = { name: string; description: string }
type Board = { date: string; rows: Repo[] }
const base = 'https://mshibanami.github.io/GitHubTrendingRSS/'
const periods = { daily: '日榜', weekly: '周榜', monthly: '月榜' }
const languages = {
  all: '全部语言',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  go: 'Go',
  rust: 'Rust',
}
const period = ref<keyof typeof periods>('daily')
const language = ref('all'),
  query = ref(''),
  saved = ref(false)
const board = ref<Board>(),
  failed = ref(false),
  loading = ref(false)
const favorite = ref<Repo[]>([])
const cache = 'ypf.trend.'
const valid = (s: string) => /^[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(s)
try {
  favorite.value = JSON.parse(
    localStorage.getItem(cache + 'stars') || '[]',
  ).filter((r: Repo) => valid(r.name))
} catch {}
const key = computed(() => period.value + '/' + language.value)
const list = computed(() =>
  (saved.value ? favorite.value : board.value?.rows || []).filter((row) =>
    (row.name + ' ' + row.description)
      .toLowerCase()
      .includes(query.value.toLowerCase().trim()),
  ),
)
const liked = (row: Repo) => favorite.value.some((r) => r.name === row.name)
function star(row: Repo) {
  favorite.value = liked(row)
    ? favorite.value.filter((r) => r.name !== row.name)
    : [row, ...favorite.value]
  try {
    localStorage.setItem(cache + 'stars', JSON.stringify(favorite.value))
  } catch {
    toast('浏览器无法保存收藏')
  }
}
function switchPeriod(id: keyof typeof periods) {
  period.value = id
  saved.value = false
}
function parse(raw: string): Board {
  if (raw.length > 15000000 || /<!DOCTYPE/i.test(raw)) throw Error()
  const doc = new DOMParser().parseFromString(raw, 'application/xml')
  if (!doc.querySelector('rss > channel')) throw Error()
  const date = new Date(
    doc.querySelector('channel > pubDate')?.textContent || '',
  )
  const rows: Repo[] = []
  for (const item of doc.querySelectorAll('channel > item')) {
    const name = item.querySelector('title')?.textContent?.trim() || ''
    if (!valid(name)) continue
    const box = document.createElement('template')
    box.innerHTML = (item.querySelector('description')?.textContent || '')
      .split('<hr')[0]
      .slice(0, 3200)
    const description =
      box.content.querySelector('p')?.textContent?.trim().slice(0, 260) || ''
    rows.push({ name, description })
  }
  return {
    rows,
    date: Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString('zh-CN'),
  }
}
let request: AbortController | undefined
let lastAttempt = 0
async function refresh() {
  request?.abort()
  const req = (request = new AbortController())
  const id = key.value
  const timer = setTimeout(() => req.abort(), 16000)
  lastAttempt = Date.now()
  failed.value = false
  loading.value = true
  try {
    const response = await fetch(base + id + '.xml', {
      signal: req.signal,
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      cache: 'no-cache',
    })
    if (!response.ok) throw Error()
    const raw = await response.text()
    if (req !== request) return
    const value = parse(raw)
    board.value = value
    try {
      localStorage.setItem(cache + id, JSON.stringify(value))
    } catch {}
  } catch {
    if (req === request) failed.value = true
  } finally {
    clearTimeout(timer)
    if (req === request) loading.value = false
  }
}
watch(
  key,
  (id) => {
    query.value = ''
    saved.value = false
    board.value = undefined
    try {
      const item = JSON.parse(localStorage.getItem(cache + id) || 'null')
      if (
        item &&
        Array.isArray(item.rows) &&
        item.rows.every((r: Repo) => valid(r.name))
      )
        board.value = item
    } catch {}
    refresh()
  },
  { immediate: true },
)
function check() {
  if (props.active && !document.hidden && Date.now() - lastAttempt > 1800000)
    refresh()
}
watch(() => props.active, check)
const timer = setInterval(check, 60000)
onUnmounted(() => {
  request?.abort()
  clearInterval(timer)
})
</script>
<template>
  <div class="trends">
    <div class="filters">
      <button
        v-for="(label, id) in periods"
        :key="id"
        :aria-pressed="!saved && period === id"
        @click="switchPeriod(id)"
      >
        {{ label }}
      </button>
      <button :aria-pressed="saved" @click="saved = !saved">
        <Star :size="15" />收藏 {{ favorite.length }}
      </button>
      <span class="space"></span>
      <select v-model="language" aria-label="编程语言" :disabled="saved">
        <option v-for="(label, id) in languages" :key="id" :value="id">
          {{ label }}
        </option>
      </select>
      <button title="刷新热榜" @click="refresh" :disabled="loading || saved">
        <RefreshCw :size="17" />
      </button>
    </div>
    <input type="search" placeholder="搜索项目名或简介" v-model="query" />
    <div class="source">
      <span
        >{{
          saved
            ? '本机收藏'
            : loading
              ? '正在更新…'
              : failed
                ? board
                  ? '更新失败，显示缓存'
                  : '暂时无法读取热榜'
                : board?.date
        }}
        · {{ list.length }} 项</span
      ><a :href="base" target="_blank" rel="noopener noreferrer"
        >GitHubTrendingRSS ↗</a
      >
    </div>
    <p v-if="!list.length && (!loading || saved)" class="muted">
      {{
        saved && !favorite.length
          ? '点项目旁的星标，收藏到本机。'
          : !saved && failed && !board
            ? '请检查网络后重新刷新。'
            : '没有匹配的项目，试试其他筛选条件。'
      }}
    </p>
    <div v-for="(row, i) in list" :key="row.name" class="repo">
      <b>{{ String(i + 1).padStart(2, '0') }}</b>
      <a
        :href="'https://github.com/' + row.name"
        target="_blank"
        rel="noopener noreferrer"
        ><strong>{{ row.name }} <ArrowUpRight :size="14" /></strong
        ><span>{{ row.description }}</span></a
      >
      <button
        :aria-label="liked(row) ? '取消收藏' : '收藏项目'"
        @click="star(row)"
      >
        <Star :size="19" :fill="liked(row) ? '#ffd15a' : 'none'" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.trends {
  background: #fffdf7;
  min-height: 100%;
  padding: clamp(14px, 4cqw, 26px);
}
.filters,
.source,
.repo {
  display: flex;
  gap: 8px;
  align-items: center;
}
.filters {
  flex-wrap: wrap;
  margin-bottom: 12px;
  gap: 4px;
}
button {
  padding: 7px 10px;
  font-size: 14px;
  border-radius: 7px;
}
button[aria-pressed='true'] {
  background: #243853;
  color: white;
}
select {
  width: auto;
  padding: 6px;
}
.source {
  margin: 14px 0;
  font-size: 12px;
  color: #586982;
  justify-content: space-between;
}
.repo {
  padding: 16px 0;
  border-top: 1px dashed #c2cdda;
  align-items: start;
  gap: 14px;
}
.repo b {
  font: 13px var(--pixel);
  color: #688096;
  margin-top: 6px;
}
.repo:nth-of-type(-n + 5) b {
  color: #c95132;
}
a {
  text-decoration: none;
  overflow-wrap: anywhere;
  flex: 1;
}
.source a {
  flex: none;
}
a:hover strong {
  text-decoration: underline;
}
.repo span {
  display: block;
  color: #43546d;
  font-size: 14px;
  margin-top: 6px;
}
@container (max-width:500px) {
  .filters .space {
    flex-basis: 100%;
  }
  .filters select {
    flex: 1;
  }
  .repo {
    gap: 7px;
  }
  .repo b {
    font-size: 11px;
  }
}
</style>
