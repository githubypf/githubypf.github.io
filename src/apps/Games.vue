<script setup lang="ts">
import { ref } from 'vue'
import Snake from './Snake.vue'
import Pairs from './Pairs.vue'
import { ArrowLeft } from 'lucide-vue-next'
defineProps<{ active: boolean }>()
const games = [
  {
    title: '像素贪吃蛇',
    hint: '方向键或触屏控制，吃掉红苹果。',
    color: '#cbf3d9',
    component: Snake,
    art: 'snake',
  },
  {
    title: '记忆翻牌',
    hint: '翻开相同的图案，找到全部八对。',
    color: '#e4ddff',
    component: Pairs,
    art: 'cards',
  },
]
const index = ref(-1)
</script>
<template>
  <div class="panel">
    <template v-if="index < 0">
      <h2>游戏中心</h2>
      <div class="tiles">
        <button
          v-for="(g, i) in games"
          :key="i"
          class="tile"
          :style="{ background: g.color }"
          @click="index = i"
        >
          <svg v-if="!i" viewBox="0 0 120 62" shape-rendering="crispEdges">
            <path
              stroke="#203748"
              stroke-width="16"
              fill="none"
              d="M14 47H40V16H62V38H84"
            />
            <path
              stroke="#51c378"
              stroke-width="11"
              fill="none"
              d="M16 47H40V16H62V38H82"
            />
            <path fill="#172c3c" d="M78 34h4v4h-4z" />
            <path fill="#ef5454" d="M97 32h14v14H97z" />
            <path fill="#268350" d="M103 32v-6h7v3h-4v3z" />
          </svg>
          <div class="cards" v-else>
            <Pixel name="games" /><Pixel name="mac" />
          </div>
          <b>{{ g.title }}</b><small>{{ g.hint }}</small>
        </button>
      </div>
    </template>
    <template v-else>
      <div class="row">
        <button @click="index = -1"><ArrowLeft :size="18" />游戏中心</button> /
        <b>{{ games[index].title }}</b>
      </div>
      <component :is="games[index].component" :active="active" />
    </template>
  </div>
</template>
<style scoped>
.tiles {
  grid-template-columns: repeat(auto-fit, minmax(min(245px, 100%), 1fr));
}
.tile > svg,
.cards {
  height: 130px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.pixel {
  width: 72px;
  background: white;
  border: 2px solid;
  border-radius: 8px;
  padding: 13px 8px;
  transform: rotate(-10deg);
}
.pixel + .pixel {
  transform: rotate(12deg);
}
</style>
