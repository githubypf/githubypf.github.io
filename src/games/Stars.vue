<script setup lang="ts">
import { computed, ref } from 'vue'
import { Lightbulb, Star } from 'lucide-vue-next'
// Each level starts from a lit sky with a reversible set of presses applied.
const puzzles = [
  [4],
  [0, 8],
  [1, 3, 5],
  [0, 2, 6, 8],
  [5, 7, 12],
  [0, 3, 6, 10],
  [2, 5, 11, 12, 14],
  [1, 3, 4, 6, 8, 15],
  [0, 2, 5, 7, 8, 13, 15],
]
const level = ref(0),
  steps = ref(0),
  hint = ref(-1)
const side = computed(() => (level.value < 4 ? 3 : 4))
const lights = ref<boolean[]>([]),
  solution = ref(new Set<number>())
const solved = computed(() => lights.value.every(Boolean))
function flip(index: number) {
  const n = side.value
  lights.value.forEach((lit, i) => {
    if (
      Math.abs((index % n) - (i % n)) +
        Math.abs(Math.floor(index / n) - Math.floor(i / n)) <=
      1
    )
      lights.value[i] = !lit
  })
}
function load(i: number) {
  level.value = i
  lights.value = Array(side.value ** 2).fill(true)
  solution.value = new Set(puzzles[i])
  solution.value.forEach(flip)
  steps.value = 0
  hint.value = -1
}
function press(index: number) {
  if (solved.value) return
  flip(index)
  if (solution.value.has(index)) solution.value.delete(index)
  else solution.value.add(index)
  hint.value = -1
  steps.value++
}
function suggest() {
  hint.value = [...solution.value][0]
}
load(0)
</script>
<template>
  <div class="arcade">
    <div class="stats">
      <b>第 {{ level + 1 }} / {{ puzzles.length }} 关</b
      ><span>{{ steps }} 步</span><span class="space"></span>
      <button class="btn" v-if="!solved" @click="suggest">
        <Lightbulb :size="15" />提示
      </button>
      <button
        v-else
        class="btn primary"
        @click="load((level + 1) % puzzles.length)"
      >
        {{ level === puzzles.length - 1 ? '再来一轮' : '下一关' }}
      </button>
      <button class="btn" @click="load(level)">重置</button>
    </div>
    <div
      class="stars"
      :style="{ gridTemplateColumns: 'repeat(' + side + ',1fr)' }"
    >
      <button
        v-for="(lit, i) in lights"
        :key="i"
        :class="{ lit, hint: i === hint }"
        :aria-label="'星灯 ' + (i + 1) + (lit ? ' 亮' : ' 暗')"
        @click="press(i)"
      >
        <Star stroke-width="1.7" :fill="lit ? '#ffe86c' : '#30436d'" />
      </button>
    </div>
    <p class="rule" aria-live="polite">
      {{
        solved
          ? level === puzzles.length - 1
            ? '全部通关！夜空因你而闪亮。'
            : '星灯全亮，过关！'
          : hint >= 0
            ? '试试青色边框标出的星灯。'
            : '点击会切换自己和上下左右的灯。让所有星灯亮起！'
      }}
    </p>
  </div>
</template>
<style scoped>
.stars {
  display: grid;
  background: #152340;
  padding: 10px;
  gap: 7px;
  border-radius: 16px;
  touch-action: manipulation;
}
.stars button {
  aspect-ratio: 1;
  min-width: 0;
  background: #233556;
  color: #677da5;
  border-radius: 14%;
  border: 2px solid #3b527a;
}
.stars .lit {
  background: #4f4664;
  color: #ffbc49;
  border-color: #ac7651;
}
.stars .hint {
  outline: 4px solid #4dffe8;
  outline-offset: -3px;
}
.stars svg {
  width: 60%;
  height: 60%;
}
.lit svg {
  filter: drop-shadow(0 0 7px #ffc342a1);
}
@container (max-width:365px) {
  .stats .btn {
    padding: 7px;
  }
  .stats {
    gap: 6px;
  }
}
</style>
