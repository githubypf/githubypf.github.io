<script setup lang="ts">
import { Check, ChevronRight, LockKeyhole } from 'lucide-vue-next'
import { prefs, openApp } from '../system'
import {
  complete,
  found,
  ripe,
  stamps,
  stories,
  temporary,
  visitGarden,
  wearingHat,
} from '../adventure'
import Buddy from '../outing/Buddy.vue'
import { buddyName } from '../outing/trip'
import StrawHat from '../StrawHat.vue'
import Sprout from '../games/Sprout.vue'

const clues = {
  garden: { title: '第一篮菜', hint: '去晴天菜园，收一株成熟的菜。' },
  heart: { title: '像素心', hint: '在画心的文章末尾，补上最后一格。' },
  clock: { title: '旧时钟', hint: '在旧站的故事末尾，叫醒 2018 年的钟。' },
}
function follow(id: (typeof stamps)[number]) {
  if (id === 'garden') return visitGarden()
  const hash = '#/post/' + stories[id]
  if (location.hash === hash) openApp('blog')
  else location.hash = hash
}
</script>
<template>
  <div class="journal">
    <div class="sky">
      <svg
        class="hills"
        viewBox="0 0 180 78"
        aria-hidden="true"
        shape-rendering="crispEdges"
      >
        <path
          fill="#fff7b2"
          d="M75 5h9v2h3v3h2v9h-3v3h-3v2h-9v-2h-3v-3h-2v-9h3V7h3Z"
        />
        <path
          fill="#ffce55"
          d="M76 7h7v2h3v3h1v5h-2v3h-3v2h-6v-2h-3v-3h-2v-5h2V9h3Z"
        />
        <path
          fill="#fffef6"
          d="M39 25h5v-4h5v-4h9v2h4v3h5v3h7v3H39Zm104-13h6V8h4V5h10v3h5v4h6v4h-31Z"
        />
        <path
          fill="#65bdaa"
          d="M0 67h15v-5h16v-6h10v-6h10v-5h15v5h11v5h10v4h27v-5h12v-6h10v-5h10v-5h9v-6h11v-4h14v50H0Z"
        />
        <path
          fill="#a4d96e"
          d="M0 72h21v-4h12v-5h10v-5h11v-3h18v4h12v4h31v-4h13v-6h12v-6h12v-5h13v-4h15v40H0Z"
        />
        <path
          fill="#75ba53"
          d="M0 76h20v-3h22v-4h22v-4h53v-4h18v3h19v-7h14v-5h12v26H0Z"
        />
        <g
          v-for="spot in ['58 62', '76 68', '151 61', '163 54', '37 69']"
          :key="spot"
          :transform="'translate(' + spot + ')'"
        >
          <path fill="#3e834a" d="M0 5h3v2h1V4h2v3h2V5h2v3H7v2H3V8H0Z" />
          <path fill="#ffffec" d="M4 0h2v2h2v2H6v2H4V4H2V2h2Z" />
          <path fill="#ffab31" d="M4 2h2v2H4Z" />
        </g>
      </svg>
      <div class="guide">
        <Buddy />
        <svg
          v-if="wearingHat"
          class="spark"
          viewBox="0 0 100 52"
          aria-hidden="true"
          shape-rendering="crispEdges"
        >
          <path
            stroke="#b36123"
            stroke-width="2"
            fill="#ffef80"
            d="M8 19h3v6h6v3h-6v6H8v-6H2v-3h6Zm76-14h3v5h5v3h-5v5h-3v-5h-5v-3h5Z"
          />
          <path
            fill="#fff"
            d="M18 10h2v3h3v2h-3v3h-2v-3h-3v-2h3ZM78 28h3v4h4v3h-4v4h-3v-4h-4v-3h4Z"
          />
        </svg>
      </div>
      <h2>{{ buddyName }}的寻宝册</h2>
      <span class="progress" role="status"
        >{{ complete ? '印章集齐啦' : '已收集' }} {{ found.length }} /
        {{ stamps.length }}</span
      >
    </div>
    <div class="sheet">
      <button
        v-for="id in stamps"
        :key="id"
        class="clue"
        :class="['for-' + id, { collected: found.includes(id) }]"
        @click="follow(id)"
      >
        <span class="stamp">
          <Sprout v-if="id === 'garden'" crop="胡萝卜" />
          <svg
            v-else-if="id === 'heart'"
            viewBox="0 0 18 18"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <path
              fill="#7f2e43"
              d="M1 4h2V2h5v2h2V2h5v2h2v7h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1Z"
            />
            <path
              fill="#eb4759"
              d="M2 5h2V3h3v2h4V3h3v2h2v5h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2Z"
            />
            <path
              fill="#ff8485"
              d="M2 5h2V3h3v2h4V3h3v2h1v2h-2v2h-2v2H6V9H3V7H2Z"
            />
            <path fill="white" d="M4 5h2v2H4Z" />
          </svg>
          <svg
            v-else
            viewBox="0 0 22 22"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <path
              fill="#273059"
              d="M4 2h14v2h2v12h-2v2H4v-2H2V4h2ZM0 18h22v3H0Z"
            />
            <path fill="#a197d5" d="M4 4h14v12H4Z" />
            <path fill="#242b52" d="M5 5h12v8H5Z" />
            <path
              fill="#7bebff"
              d="M7 7h2v4H7ZM10 7h1v1h-1Zm0 3h1v1h-1Zm2-3h3v4h-3Z"
            />
            <path fill="#ffe582" d="M15 14h2v1h-2Z" />
          </svg>
        </span>
        <span class="clue-text">
          <b
            >{{ clues[id].title
            }}<small v-if="found.includes(id)"
              ><Check :size="13" /> 已收集</small
            ></b
          >
          <span>{{
            id === 'garden' && ripe
              ? '菜园里有 ' + ripe + ' 株菜熟啦，去收菜吧！'
              : clues[id].hint
          }}</span>
        </span>
        <ChevronRight class="go" :size="18" />
      </button>
      <div class="reward" :class="{ unlocked: complete }">
        <StrawHat />
        <div>
          <b>小雏菊草帽</b
          ><span>{{
            complete ? '给伙伴的寻宝纪念。' : '集齐三枚印章，给伙伴戴上草帽。'
          }}</span>
        </div>
        <LockKeyhole v-if="!complete" :size="18" />
        <button v-else-if="!prefs.pet" @click="prefs.pet = true">
          显示桌宠
        </button>
        <button
          v-else
          :aria-pressed="wearingHat"
          @click="prefs.strawHat = !prefs.strawHat"
        >
          {{ wearingHat ? '摘下' : '戴上' }}
        </button>
      </div>
      <footer>
        <label
          ><input type="checkbox" v-model="prefs.petHints" /> 桌面提示</label
        >
        <span>{{ temporary ? '进度仅在本页有效' : '印章保存在此浏览器' }}</span>
      </footer>
    </div>
  </div>
</template>
<style scoped>
.journal {
  min-height: calc(100% - 47px);
  color: #392e29;
  background-color: #fff9e8;
  background-image:
    linear-gradient(#c6974010 1px, transparent 1px),
    linear-gradient(90deg, #c6974010 1px, transparent 1px);
  background-size: 18px 18px;
}
.sky {
  position: relative;
  overflow: hidden;
  padding: 0 clamp(16px, 5cqw, 38px);
  height: clamp(122px, 25cqw, 152px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 10px;
  background: linear-gradient(#8ad9ff, #d6f5ff);
  border-bottom: 2px solid #364138;
}
.hills {
  position: absolute;
  height: 100%;
  right: 0;
  bottom: 0;
}
.guide {
  position: absolute;
  height: 74%;
  aspect-ratio: 124/132;
  right: 11%;
  bottom: 3%;
  filter: drop-shadow(0 3px #3556394f);
}
.spark {
  position: absolute;
  width: 154%;
  left: -33%;
  top: -8%;
  pointer-events: none;
  animation: twinkle 0.6s ease-out;
}
@keyframes twinkle {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  65% {
    transform: scale(1.12);
  }
}
h2 {
  font-size: clamp(18px, 5.25cqw, 30px);
  line-height: 1.28;
  max-width: 60%;
  overflow-wrap: anywhere;
  letter-spacing: 1px;
  color: #213959;
  text-shadow: 0 2px white;
  position: relative;
  margin: 0;
}
.progress {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 2px solid #283450;
  background: #fff3b7;
  color: #362a27;
  border-radius: 20px;
  box-shadow: 0 2px #283450;
  padding: 3px 12px;
  font-size: 13px;
  font-weight: bold;
}
.sheet {
  max-width: 650px;
  margin: auto;
  padding: clamp(12px, 4cqw, 18px);
  padding-bottom: 10px;
  display: grid;
  gap: 12px;
}
.clue,
.reward {
  display: flex;
  gap: clamp(9px, 3cqw, 17px);
  padding: 11px 14px;
  text-align: left;
  border: 2px solid #45362d;
  border-radius: 12px;
  box-shadow: 0 3px #45362d;
  background: #fffdf6;
  align-items: center;
  transition: transform 0.15s;
}
.clue:hover {
  transform: translateY(-2px);
  background: #fff5cb;
}
.clue:active {
  transform: translateY(2px);
  box-shadow: 0 1px #45362d;
}
.for-garden {
  --paper: #e2f5ba;
}
.for-heart {
  --paper: #ffdae1;
}
.for-clock {
  --paper: #dce7ff;
}
.stamp {
  display: grid;
  place-items: center;
  flex: none;
  width: clamp(46px, 10cqw, 58px);
  aspect-ratio: 1;
  border: 1px dashed #8e7862;
  outline: 3px solid var(--paper);
  background: var(--paper);
  border-radius: 8px;
  transform: rotate(-5deg);
}
.stamp svg {
  width: 75%;
  filter: drop-shadow(0 2px #614a3633);
}
.for-heart .stamp {
  transform: rotate(5deg);
}
.collected .stamp {
  border-style: solid;
  border-color: #487053;
}
.clue-text,
.reward div {
  flex: 1;
}
.clue-text b,
.reward b {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-size: 16px;
}
.clue-text span,
.reward span {
  display: block;
  color: #615346;
  font-size: 13px;
  margin-top: 3px;
}
.clue-text small {
  color: #2c6548;
  display: flex;
  align-items: center;
  font-size: 12px;
  gap: 2px;
}
.go {
  flex: none;
}
.reward {
  box-shadow: none;
  background: #feecbb;
  border: 2px dashed #ac7c40;
}
.reward.unlocked {
  background: #e2f6cc;
  border: 2px solid #4f7345;
}
.reward > svg:first-child {
  width: clamp(46px, 10cqw, 58px);
  transform: rotate(-10deg);
}
.reward button {
  font-weight: bold;
  font-size: 13px;
  color: white;
  background: #386047;
  border-radius: 8px;
  padding: 7px 12px;
}
footer,
footer label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #6b5947;
}
footer label {
  gap: 4px;
  cursor: pointer;
  min-height: 30px;
}
footer input {
  width: 16px;
  height: 16px;
  accent-color: #447355;
  padding: 0;
}
@container (max-width:440px) {
  .guide {
    right: 4%;
  }
  .hills {
    right: -12%;
  }
  .clue,
  .reward {
    padding: 12px 10px;
  }
  .clue-text b,
  .reward b {
    font-size: 15px;
  }
}
</style>
