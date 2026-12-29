<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Check, Clock3 } from 'lucide-vue-next'
import {
  openApp,
  openStudio,
  openTool,
  prefs,
  showDesktop,
  newsTab,
} from '../system'
const pending = [
  ['经典画图', '1j01/jspaint', '用画笔、填充和形状画图，导出 PNG。'],
  ['图片识字', 'naptha/tesseract.js', '粘贴截图，提取中英文文字。'],
  ['代码实验室', 'live-codes/livecodes', '在独立环境里编辑和运行前端代码。'],
  ['流程图', 'mermaid-js/mermaid', '用文本画出流程图和时序图。'],
  ['PDF 制作', 'pdfme/pdfme', '通过模板填写内容并导出 PDF。'],
]
const done = [
  [
    '思维导图',
    '',
    '用 Markdown 大纲生成导图，折叠分支并导出 PNG 或 SVG。',
    'mind',
  ],
  [
    '二维码',
    'unjs/uqr',
    '用网址或文字生成二维码，也能用 jsQR 在本机识别截图。',
    'qr',
  ],
  ['文字卡片', '', '把喜欢的文章摘句排成一张图。', 'card'],
  ['今日清单', '', '安排待办、标记重点，带着任务去专注小屋。', 'tasks'],
  [
    '图片压缩',
    '',
    '用浏览器自带的图片编码功能调整画质和尺寸，对比体积。',
    'compress',
  ],
  [
    '桌面宠物',
    'JOhnsonKC201/pixelpets',
    '拖动猫狗，右键喂食、换毛色或带它出门。',
    'pet',
  ],
  ['音乐播放器', 'captbaritone/webamp', '用复古播放器播放本地音频。', 'music'],
  [
    'GitHub 热榜',
    'mshibanami/GitHubTrendingRSS',
    '在每日新闻里看开源项目趋势。',
    'news',
  ],
  [
    '像素工坊',
    'giventofly/pixelit',
    '将图片像素化，下载或设为桌面壁纸。',
    'studio',
  ],
]
const completed = ref(false)
function launch(id: string) {
  if (id === 'mind' || id === 'card' || id === 'qr') return openTool(id)
  if (id === 'compress') return openStudio('compress')
  if (id === 'studio') return openStudio('pixel')
  if (id === 'pet') {
    prefs.pet = true
    showDesktop()
    return
  }
  if (id === 'news') newsTab.value = 'trending'
  openApp(id)
}
</script>
<template>
  <div class="plan">
    <div class="heading">
      <h2>接入清单</h2>
      <span>{{ done.length }} / {{ done.length + pending.length }} 已完成</span>
    </div>
    <div class="meter">
      <div
        :style="{
          width: (100 * done.length) / (done.length + pending.length) + '%',
        }"
      ></div>
    </div>
    <div class="row">
      <button
        class="btn"
        :class="{ primary: !completed }"
        @click="completed = false"
      >
        待接入 {{ pending.length }}</button
      ><button
        class="btn"
        :class="{ primary: completed }"
        @click="completed = true"
      >
        已接入 {{ done.length }}
      </button>
    </div>
    <div
      class="item"
      v-for="[title, repo, desc, id] in completed ? done : pending"
      :key="title"
    >
      <Check v-if="id" color="#138256" /><Clock3 v-else color="#aa6718" />
      <div>
        <b>{{ title }}</b>
        <p>{{ desc }}</p>
        <a
          v-if="repo"
          :href="'https://github.com/' + repo"
          target="_blank"
          rel="noopener noreferrer"
          >{{ repo }} <ArrowUpRight :size="13"
        /></a>
        <small v-else>站内自制 · 仅本机处理</small>
      </div>
      <button v-if="id" class="btn" @click="launch(id)">打开</button>
    </div>
  </div>
</template>
<style scoped>
.plan {
  padding: clamp(15px, 4cqw, 24px);
  background: #fffdf4;
}
.heading,
.item {
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
}
.heading span {
  font-size: 13px;
}
h2 {
  margin: 0;
}
.meter {
  height: 9px;
  margin: 12px 0 20px;
  background: #dfe6ed;
  border-radius: 6px;
  overflow: hidden;
}
.meter div {
  height: 100%;
  background: #34ad84;
}
.item {
  border-top: 1px dashed #c8c0ab;
  padding: 14px 0;
  align-items: flex-start;
}
.item div {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.item p {
  font-size: 14px;
  margin: 3px 0;
  color: #455772;
}
a {
  font-size: 13px;
  text-decoration: none;
}
</style>
