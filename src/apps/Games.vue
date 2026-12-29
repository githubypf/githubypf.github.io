<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { events, finish, medals, record, unsaved } from '../games/rally'
import Rally from '../games/Rally.vue'
import { currentGame, openApp } from '../system'
import { visitFair, stamps } from '../fair/ticket'
import { openBook } from '../passport/pages'
import { ArrowLeft, ExternalLink, Gamepad2, Link2 } from 'lucide-vue-next'
import { copyLink } from '../context'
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
const worlds = [
  {
    app: 'outing',
    title: '山湖假日',
    hint: '钓鱼、观鸟、露营',
    color: '#caefcd',
  },
  {
    app: 'kitchen',
    title: '菜园厨房',
    hint: '选食材，掌握火候',
    color: '#ffe2c0',
  },
  {
    app: 'aquarium',
    title: '桌面水族箱',
    hint: '养鱼、喂食、造景',
    color: '#c6ecff',
  },
  { app: 'puzzle', title: '旅行拼图', hint: '拼出四地风景', color: '#ffe0e4' },
]
const games = [
  {
    title: '晴天菜园',
    hint: '种菜、养花、拍蝴蝶',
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
const challenges = {
  sail: defineAsyncComponent(() => import('../games/sail/Sail.vue')),
  parcel: defineAsyncComponent(() => import('../games/parcel/Parcel.vue')),
  pond: defineAsyncComponent(() => import('../games/pond/Pond.vue')),
}
const challenge = computed(() => events.find((e) => e.id === currentGame.value))
const panel = ref<HTMLElement>()
watch(
  currentGame,
  () => {
    const container = panel.value?.closest('.content')
    if (container) container.scrollTop = 0
  },
  { flush: 'post' },
)
function back() {
  currentGame.value = ''
  if (location.hash.startsWith('#/app/games/'))
    history.replaceState(null, '', '#/app/games')
}
function share(id: string) {
  const url = new URL(location.pathname, location.origin)
  url.hash = '/app/games/' + id
  copyLink(url.href)
}
</script>
<template>
  <div
    ref="panel"
    class="arcade-panel"
    :class="{ embedded: game?.art === 'valley' }"
  >
    <template v-if="challenge">
      <div class="crumb">
        <button @click="back"><ArrowLeft :size="18" />游戏中心</button>
        / <b>{{ challenge.title }}</b>
        <small class="best" aria-live="polite">{{
          record[challenge.id] === undefined
            ? '奖章 ' + medals + '/3'
            : '最佳 ' + record[challenge.id]
        }}</small>
        <button
          class="share"
          @click="share(challenge.id)"
          title="复制游戏链接"
          aria-label="复制游戏链接"
        >
          <Link2 :size="18" />
        </button>
      </div>
      <component
        :is="challenges[challenge.id]"
        :active="active"
        @win="challenge && finish(challenge.id, $event)"
      />
      <small v-if="unsaved.has(challenge.id)" role="status"
        >成绩仅在本页保留</small
      >
    </template>
    <template v-else-if="!game">
      <div class="heading">
        <Gamepad2 :size="26" />
        <h2>游戏中心</h2>
        <span class="space"></span>
        <small
          >{{ games.length + worlds.length + events.length + 1 }} 款游戏</small
        >
      </div>
      <Rally />
      <div class="tiles">
        <button class="festival" data-app="fair" @click="visitFair()">
          <Pixel name="fair" /><b>山湖夜市</b>
          <span>捞金鱼 · 做刨冰 · 放烟花</span>
          <strong>集章 {{ stamps.length }}/3</strong>
        </button>
        <button
          v-for="g in worlds"
          :key="g.app"
          class="tile launch-game"
          :data-app="g.app"
          :style="{ background: g.color }"
          @click="openApp(g.app)"
        >
          <div class="app-cover"><Pixel :name="g.app" /></div>
          <b>{{ g.title }}</b><small>{{ g.hint }}</small>
        </button>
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
        <button @click="back"><ArrowLeft :size="18" />游戏中心</button>
        /
        <b>{{ game.title }}</b>
        <button
          v-if="game.art === 'garden'"
          class="journal"
          @click="openApp('kitchen')"
        >
          <Pixel name="kitchen" />厨房
        </button>
        <button
          v-if="game.art === 'garden'"
          class="journal"
          @click="openBook('stamps')"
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
  padding: clamp(14px, 2cqw, 18px) clamp(14px, 3cqw, 26px);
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
.best {
  margin-left: auto;
  white-space: nowrap;
  font-weight: bold;
  color: #216358;
  font-size: 12px;
}
.share {
  width: 30px;
  height: 28px;
  background: #dceaf9;
  border-radius: 6px;
}
.share:hover {
  background: #badbfd;
}
.festival {
  grid-column: 1 / -1;
  border: 2px solid #22273a;
  border-radius: 12px;
  box-shadow: 0 3px #22273a;
  color: #fff9db;
  background: linear-gradient(105deg, #302a61, #484298 60%, #8a406b);
  justify-content: flex-start;
  padding: 6px 12px;
  gap: 12px;
  font-size: 15px;
}
.festival .pixel {
  width: 32px;
}
.festival b {
  color: #ffdf89;
  font-size: 17px;
}
.festival strong {
  margin-left: auto;
  background: #ffdf89;
  color: #60343a;
  border-radius: 14px;
  padding: 3px 11px;
  font-size: 13px;
}
.festival:hover {
  filter: brightness(1.13);
}
@container (max-width: 470px) {
  .festival {
    flex-wrap: wrap;
    gap: 0 8px;
  }
  .festival span {
    width: 100%;
    order: 1;
    text-align: left;
    font-size: 13px;
    padding: 2px 0 3px 40px;
  }
}
.app-cover {
  width: 100%;
  height: clamp(76px, 14cqw, 112px);
  display: grid;
  place-items: center;
  margin-bottom: 6px;
}
.app-cover .pixel {
  width: clamp(60px, 10cqw, 92px);
  filter: drop-shadow(0 4px #25334431);
}
.launch-game:hover .pixel {
  transform: translateY(-3px);
}
.journal + .journal {
  margin-left: 2px;
}
@container (min-width:700px) {
  .tiles .tile {
    padding-block: 10px;
  }
  .tiles .tile :deep(.cover),
  .app-cover {
    height: 80px;
  }
  .app-cover .pixel {
    width: 78px;
  }
}
.journal {
  margin-left: auto;
  font-size: 13px;
  gap: 4px;
}
.journal .pixel {
  width: 20px;
}
@container (max-width: 410px) {
  .journal .pixel {
    display: none;
  }
  .crumb button {
    font-size: 12px;
  }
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
