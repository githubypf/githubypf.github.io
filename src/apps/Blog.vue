<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { marked } from 'marked'
import { ArrowLeft, ChevronRight } from 'lucide-vue-next'
const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
const posts = Object.entries(files)
  .map(([file, text]) => {
    const [title, ...body] = text.trim().split('\n')
    return {
      slug: encodeURIComponent(file.split('/').pop()!.slice(0, -3)),
      title: title.replace(/^#\s*/, ''),
      date: file.split('/').pop()!.slice(0, 10),
      body: body.join('\n').trim(),
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))
const current = ref<(typeof posts)[number]>()
const panel = ref<HTMLElement>()
const copied = ref(false)
function route() {
  current.value = posts.find((p) => '#/post/' + p.slug === location.hash)
}
function back() {
  history.replaceState(null, '', location.pathname + location.search)
  current.value = undefined
}
async function share() {
  try {
    await navigator.clipboard.writeText(location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    window.prompt('复制这篇文章的链接', location.href)
  }
}
onMounted(() => {
  route()
  window.addEventListener('hashchange', route)
})
onUnmounted(() => window.removeEventListener('hashchange', route))
watch(current, () => panel.value?.parentElement?.scrollTo(0, 0))
const query = ref('')
const list = computed(() =>
  posts.filter((p) =>
    (p.title + p.body).toLowerCase().includes(query.value.toLowerCase()),
  ),
)
</script>
<template>
  <div class="panel" ref="panel">
    <article v-if="current">
      <div class="row">
        <button class="muted" @click="back">
          <ArrowLeft :size="17" />返回文章</button
        ><button @click="share">{{ copied ? '已复制' : '复制链接' }}</button>
      </div>
      <small>{{ current.date }}</small>
      <h1>{{ current.title }}</h1>
      <div v-html="marked.parse(current.body)"></div>
    </article>
    <template v-else>
      <div class="row">
        <h2>我的文章</h2>
        <input placeholder="搜索标题或正文" v-model="query" />
      </div>
      <a
        v-for="p in list"
        :key="p.slug"
        class="post"
        :href="'#/post/' + p.slug"
      >
        <div>
          <small>{{ p.date }}</small>
          <h3>{{ p.title }}</h3>
          <span>{{ p.body.split('\n')[0] }}</span>
        </div>
        <ChevronRight />
      </a>
      <p v-if="!list.length">没有找到匹配的文章</p>
    </template>
  </div>
</template>
<style scoped>
.row {
  justify-content: space-between;
}
h2 {
  margin: 0;
}
input {
  max-width: 225px;
}
.post {
  display: flex;
  align-items: center;
  color: inherit;
  text-decoration: none;
  padding: 18px 4px;
  border-top: 1px dashed #b6c4d6;
  text-align: left;
  width: 100%;
  justify-content: space-between;
}
.post div {
  min-width: 0;
}
.post span {
  display: block;
  color: #546782;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
h3 {
  margin: 5px 0;
}
.post:hover {
  color: #2463aa;
}
article {
  max-width: 660px;
  margin: auto;
  font-size: 16px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
article :deep(h2) {
  margin: 24px 0 8px;
  font-size: 19px;
}
article :deep(img) {
  max-width: 100%;
}
article :deep(pre) {
  overflow: auto;
  background: #202941;
  color: white;
  padding: 15px;
  border-radius: 8px;
}
</style>
