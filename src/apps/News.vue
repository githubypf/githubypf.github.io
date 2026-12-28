<script setup lang="ts">
import { ref, watch } from 'vue'
import { Flame, Newspaper } from 'lucide-vue-next'
import Daily from './Daily.vue'
import Trending from './Trending.vue'
import { newsTab } from '../system'
defineProps<{ active: boolean }>()
const daily = ref(newsTab.value === 'daily'),
  trending = ref(!daily.value)
watch(newsTab, (tab) => {
  if (tab === 'daily') daily.value = true
  else trending.value = true
  if (['#/app/news', '#/app/trending'].includes(location.hash))
    history.replaceState(
      null,
      '',
      tab === 'daily' ? '#/app/news' : '#/app/trending',
    )
})
</script>
<template>
  <nav class="news-nav">
    <button :aria-pressed="newsTab === 'daily'" @click="newsTab = 'daily'">
      <Newspaper :size="17" />中文日报
    </button>
    <button
      :aria-pressed="newsTab === 'trending'"
      @click="newsTab = 'trending'"
    >
      <Flame :size="17" />GitHub 热榜
    </button>
  </nav>
  <Daily
    v-if="daily || newsTab === 'daily'"
    v-show="newsTab === 'daily'"
    :active="active && newsTab === 'daily'"
  />
  <Trending
    v-if="trending || newsTab === 'trending'"
    v-show="newsTab === 'trending'"
    :active="active && newsTab === 'trending'"
  />
</template>
<style scoped>
.news-nav {
  display: flex;
  gap: 6px;
  position: sticky;
  top: 0;
  background: #f1f5fa;
  z-index: 1;
  padding: 8px 14px;
  border-bottom: 1px solid #c9d3e2;
}
.news-nav button {
  flex: 1;
  padding: 7px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: bold;
}
.news-nav button[aria-pressed='true'] {
  background: #263b57;
  color: white;
}
</style>
