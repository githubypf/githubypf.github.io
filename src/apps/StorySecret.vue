<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { BookOpen, Power, RotateCcw } from 'lucide-vue-next'
import { complete, discover, type Story } from '../adventure'
import { now } from '../system'
import { openBook } from '../passport/pages'

const props = defineProps<{ kind: Story }>()
const name = props.kind === 'heart' ? '像素心' : '旧时钟'
const revealed = ref(false)
const hint = ref('')
const pattern = [
  '.##.##.',
  '#######',
  '#######',
  '.#####.',
  '..###..',
  '...#...',
].join('')
const tip = pattern.lastIndexOf('#')
const cursor = ref(tip)
const grid = ref<HTMLElement>()
const actions = ref<HTMLElement>()
function reveal() {
  revealed.value = true
  if (!discover(props.kind)) hint.value = '寻宝册里已经有「' + name + '」啦。'
  else
    hint.value = complete.value
      ? '印章集齐啦，伙伴有新草帽了！'
      : name + '已收进寻宝册！'
  nextTick(() => actions.value?.scrollIntoView({ block: 'nearest' }))
}
function reset() {
  revealed.value = false
  hint.value = ''
  grid.value?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus()
}
function fill(i: number) {
  if (revealed.value) return
  if (i === tip) reveal()
  else hint.value = '还差一个小尖儿。试试最下面那一排？'
}
function move(e: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -7, ArrowDown: 7 }[
    e.key
  ]
  if (!step) return
  e.preventDefault()
  const next = cursor.value + step
  const target = (e.currentTarget as HTMLElement).children[
    next
  ] as HTMLButtonElement
  target?.focus()
}
</script>
<template>
  <section class="story-secret" :data-kind="kind" :aria-label="name">
    <div
      v-if="kind === 'heart'"
      ref="grid"
      class="pixels"
      role="group"
      aria-label="补上心尖。方向键移动，回车填色。"
      @keydown="move"
    >
      <button
        v-for="(mark, i) in pattern"
        :key="i"
        :aria-label="
          '第' + (Math.floor(i / 7) + 1) + '行第' + ((i % 7) + 1) + '列'
        "
        :aria-pressed="mark === '#' && (i !== tip || revealed)"
        :tabindex="cursor === i ? 0 : -1"
        @focus="cursor = i"
        @click="fill(i)"
      ></button>
    </div>
    <button
      v-else
      class="monitor"
      :aria-pressed="revealed"
      :aria-label="revealed ? '关闭旧时钟' : '打开旧时钟'"
      @click="revealed ? reset() : reveal()"
    >
      <template v-if="revealed">
        <span
          >{{ now.toLocaleDateString('sv-SE') }}
          {{ now.toLocaleDateString('zh-CN', { weekday: 'long' }) }}</span
        >
        <strong>{{ now.toTimeString().slice(0, 8) }}</strong>
        <span>戊戌 狗 年</span>
      </template>
      <template v-else><Power /><span>按一下开机</span></template>
    </button>
    <div>
      <b>{{
        kind === 'heart' ? '救救这条「短裤」' : '翻到了 2018 年的电子钟'
      }}</b>
      <p v-if="kind === 'heart'">
        {{
          revealed
            ? '对啦，有了这个尖儿，才是我最喜欢的那颗心。'
            : '再涂一格就能变回爱心。你会点哪里？'
        }}
      </p>
      <p v-else>
        {{
          revealed
            ? '秒数还在跳，狗年怎么还没过完？'
            : '通上电看看。猜猜现在是什么年？'
        }}
      </p>
      <div role="status">{{ hint }}</div>
      <div v-if="revealed" class="actions" ref="actions">
        <button class="btn" @click="openBook('stamps')">
          <BookOpen :size="16" />打开寻宝册
        </button>
        <button v-if="kind === 'heart'" @click="reset">
          <RotateCcw :size="15" />再来一次
        </button>
      </div>
    </div>
  </section>
</template>
<style scoped>
.story-secret {
  display: grid;
  grid-template-columns: 196px 1fr;
  align-items: center;
  gap: 20px;
  padding: 18px;
  margin: 24px 0 4px;
  border: 2px solid var(--ink);
  border-radius: 12px;
  box-shadow: 0 3px var(--ink);
  color: var(--ink);
  background: #ffe8ec;
  font-size: 14px;
  line-height: 1.65;
}
.story-secret b {
  font-size: 17px;
}
.story-secret p {
  margin: 6px 0;
}
[role='status'] {
  font-weight: bold;
  color: #295e49;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 10px;
}
.pixels {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  width: min(196px, 100%);
  touch-action: manipulation;
}
.pixels button {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 3px;
  background: #fffaf7;
  box-shadow: inset 0 0 0 1px #eabec3;
}
.pixels button[aria-pressed='true'] {
  background: #f65b74;
  box-shadow:
    inset 0 -3px #be354e,
    inset 0 3px #ff8e9a;
}
.pixels button:focus-visible,
.pixels button:hover {
  outline: 2px solid var(--ink);
  z-index: 1;
}
[data-kind='clock'] {
  background: #e1edff;
}
.monitor {
  flex-direction: column;
  height: 146px;
  width: min(196px, 100%);
  color: #daf6ff;
  border: 6px solid #25314c;
  border-radius: 10px;
  background: radial-gradient(ellipse at center, #0a2e38, black 80%);
  font:
    13px/1.6 Consolas,
    monospace;
  text-shadow: 0 0 12px #0aafe6;
}
.monitor strong {
  font-size: 28px;
  line-height: 1.2;
}
.monitor:hover {
  border-color: #3a5480;
}
@container (max-width: 555px) {
  .story-secret {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    text-align: center;
    gap: 14px;
    padding: 14px;
  }
  .actions {
    justify-content: center;
  }
}
</style>
