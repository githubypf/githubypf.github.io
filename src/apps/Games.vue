<script setup lang="ts">
import { ref } from 'vue'
import { ArrowLeft, Gamepad2 } from 'lucide-vue-next'
import Snake from './Snake.vue'
import Pairs from './Pairs.vue'
import Colors from '../games/Colors.vue'
import Stars from '../games/Stars.vue'
import TicTac from '../games/TicTac.vue'
import Moles from '../games/Moles.vue'
import Cover from '../games/Cover.vue'
defineProps<{ active: boolean }>()
const games = [
  {
    title: '打地鼠',
    hint: '30 秒手速挑战',
    color: '#dcf5bb',
    component: Moles,
    art: 'moles',
  },
  {
    title: '井字棋',
    hint: '人机或双人对战',
    color: '#d2eaff',
    component: TicTac,
    art: 'tic',
  },
  {
    title: '点亮星灯',
    hint: '9 关灯光谜题',
    color: '#e4ddff',
    component: Stars,
    art: 'stars',
  },
  {
    title: '像素找色',
    hint: '12 关眼力挑战',
    color: '#ffe5d4',
    component: Colors,
    art: 'colors',
  },
  {
    title: '像素贪吃蛇',
    hint: '吃苹果，躲开尾巴',
    color: '#c6f2e8',
    component: Snake,
    art: 'snake',
  },
  {
    title: '记忆翻牌',
    hint: '找出 8 对图案',
    color: '#ffdce8',
    component: Pairs,
    art: 'cards',
  },
]
const index = ref(-1)
</script>
<template>
  <div class="arcade-panel">
    <template v-if="index < 0">
      <div class="heading">
        <Gamepad2 :size="26" />
        <h2>游戏中心</h2>
        <span class="space"></span><small>{{ games.length }} 款游戏</small>
      </div>
      <div class="tiles">
        <button
          v-for="(g, i) in games"
          :key="g.art"
          class="tile"
          :style="{ background: g.color }"
          @click="index = i"
        >
          <Cover :kind="g.art" />
          <b>{{ g.title }}</b><small>{{ g.hint }}</small>
        </button>
      </div>
    </template>
    <template v-else>
      <div class="crumb">
        <button @click="index = -1"><ArrowLeft :size="18" />游戏中心</button> /
        <b>{{ games[index].title }}</b>
      </div>
      <component :is="games[index].component" :active="active" />
    </template>
  </div>
</template>
<style scoped>
.arcade-panel {
  padding: clamp(14px, 3cqw, 26px);
  user-select: none;
  touch-action: manipulation;
}
.heading,
.crumb {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.heading h2 {
  margin: 0;
}
.heading small {
  font-weight: bold;
}
.tile {
  padding: 14px 16px;
  gap: 2px;
  min-width: 0;
}
.tile:hover :deep(.cover) {
  transform: translateY(-3px);
}
@container (max-width:600px) {
  .tile {
    padding: 10px 11px;
  }
  .tile b {
    font-size: 15px;
  }
  .tile small {
    font-size: 12px;
  }
}
.arcade-panel :deep(.arcade) {
  width: min(100%, 328px);
  margin: auto;
}
.arcade-panel :deep(.stats) {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.arcade-panel :deep(.stats .btn) {
  font-size: 14px;
  padding: 6px 10px;
}
.arcade-panel :deep(.rule) {
  font-size: 13px;
  color: #40506c;
  line-height: 1.55;
  text-align: center;
  margin: 12px 0 0;
}
</style>
