<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { currentGame, openApp } from '../system'
import { ArrowLeft, ExternalLink, Gamepad2 } from 'lucide-vue-next'
import Snake from './Snake.vue'
import Pairs from './Pairs.vue'
import Colors from '../games/Colors.vue'
import Stars from '../games/Stars.vue'
import TicTac from '../games/TicTac.vue'
import Moles from '../games/Moles.vue'
import Cover from '../games/Cover.vue'
defineProps<{ active: boolean }>()
const valley =
  'https://wangzifan396-wzf.github.io/mini-browser-games/pocket-farm.html'
const games = [
  {
    title: '晴天菜园',
    hint: '随手种菜，离线生长',
    color: '#fff0b6',
    component: defineAsyncComponent(() => import('../games/Garden.vue')),
    art: 'garden',
  },
  {
    title: '四季小农场',
    hint: '四季轮作，经营农庄',
    color: '#cdeee6',
    art: 'valley',
  },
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
const game = computed(() => games.find((g) => g.art === currentGame.value))
</script>
<template>
  <div class="arcade-panel" :class="{ embedded: game?.art === 'valley' }">
    <template v-if="!game">
      <div class="heading">
        <Gamepad2 :size="26" />
        <h2>游戏中心</h2>
        <span class="space"></span>
        <button class="holiday" @click="openApp('outing')">
          <Pixel name="outing" />山湖假日
        </button>
      </div>
      <div class="tiles">
        <button
          v-for="g in games"
          :key="g.art"
          class="tile"
          :style="{ background: g.color }"
          @click="currentGame = g.art"
        >
          <Cover :kind="g.art" />
          <b>{{ g.title }}</b><small>{{ g.hint }}</small>
        </button>
      </div>
    </template>
    <template v-else>
      <div class="crumb">
        <button @click="currentGame = ''">
          <ArrowLeft :size="18" />游戏中心
        </button>
        /
        <b>{{ game.title }}</b>
        <button
          v-if="game.art === 'garden'"
          class="journal"
          @click="openApp('treasure')"
        >
          <Pixel name="treasure" />寻宝册
        </button>
        <a
          v-if="game.art === 'valley'"
          :href="valley"
          target="_blank"
          rel="noopener noreferrer"
        >
          原站打开 <ExternalLink :size="14" />
        </a>
      </div>
      <template v-if="game.art === 'valley'">
        <iframe
          :src="valley"
          title="四季小农场：溪谷年鉴"
          referrerpolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin"
        />
        <small
          >来自
          <a
            href="https://github.com/wangzifan396-wzf/mini-browser-games"
            target="_blank"
            rel="noopener noreferrer"
            >wangzifan396-wzf</a
          >
          · 换浏览器或去原站前，请先导出存档码。</small
        >
      </template>
      <component v-else :is="game.component" :active="active" />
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
.holiday {
  font-weight: bold;
  background: #d9f3d9;
  font-size: 14px;
  padding: 4px 10px;
  border: 2px solid var(--ink);
  box-shadow: 0 2px var(--ink);
  border-radius: 9px;
}
.holiday:hover {
  background: #ffedab;
}
.holiday .pixel {
  width: 24px;
}
.journal {
  margin-left: auto;
  font-size: 13px;
  gap: 4px;
}
.journal .pixel {
  width: 20px;
}
@container (max-width: 360px) {
  .crumb {
    gap: 5px;
    font-size: 13px;
  }
}
.embedded {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0;
}
.embedded .crumb {
  margin: 0;
  padding: 10px 12px;
  font-size: clamp(13px, 3.8cqw, 15px);
  gap: 6px;
}
.embedded .crumb a {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
}
.embedded iframe {
  width: 100%;
  flex: 1;
  border: none;
  background: #14241c;
}
.embedded small {
  padding: 5px 10px;
  font-size: 12px;
  text-align: center;
}
.embedded a {
  color: #295887;
}
@container (min-width: 700px) {
  .tiles {
    grid-template-columns: repeat(4, 1fr);
  }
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
