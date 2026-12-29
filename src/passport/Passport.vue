<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import { Footprints, Ticket, BookHeart } from 'lucide-vue-next'
import Treasure from '../apps/Treasure.vue'
import { currentPage } from './pages'

const tabs = [
  { id: 'stamps', title: '寻宝印章', icon: BookHeart, component: Treasure },
  {
    id: 'records',
    title: '旅行足迹',
    icon: Footprints,
    component: defineAsyncComponent(() => import('./records/Records.vue')),
  },
  {
    id: 'tickets',
    title: '随心逛逛',
    icon: Ticket,
    component: defineAsyncComponent(() => import('./tickets/Tickets.vue')),
  },
] as const
const head = ref<HTMLElement>()
watch(currentPage, () => head.value?.parentElement?.scrollTo(0, 0))
</script>
<template>
  <nav ref="head" class="pages" aria-label="寻宝册">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :data-page="tab.id"
      :aria-pressed="currentPage === tab.id"
      @click="currentPage = tab.id"
    >
      <component :is="tab.icon" :size="17" />{{ tab.title }}
    </button>
  </nav>
  <KeepAlive>
    <component :is="tabs.find((t) => t.id === currentPage)?.component" />
  </KeepAlive>
</template>
<style scoped>
.pages {
  position: sticky;
  top: 0;
  z-index: 4;
  display: flex;
  padding: 8px 12px 0;
  gap: 7px;
  background: #e3c697;
  border-bottom: 2px solid #3e3041;
}
.pages button {
  flex: 1;
  background: #f3e5c7;
  border-radius: 10px 10px 0 0;
  border: 2px solid #3e3041;
  border-bottom: none;
  padding: 8px 4px;
  color: #554334;
  font-size: 14px;
  font-weight: bold;
}
.pages button:hover {
  background: #fff3be;
}
.pages button[aria-pressed='true'] {
  background: #ffda7c;
  color: #3e2831;
}
.pages button:nth-child(2)[aria-pressed='true'] {
  background: #c3f1cd;
}
.pages button:nth-child(3)[aria-pressed='true'] {
  background: #ffc4ac;
}
@container (max-width: 380px) {
  .pages {
    padding: 7px 7px 0;
    gap: 4px;
  }
  .pages button {
    font-size: 13px;
    gap: 4px;
  }
}
</style>
