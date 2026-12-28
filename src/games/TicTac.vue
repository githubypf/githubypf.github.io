<script setup lang="ts">
import { ref, computed } from 'vue'
const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
const board = ref<string[]>(Array(9).fill(''))
const solo = ref(true)
const turn = computed(() =>
  board.value.filter(Boolean).length % 2 ? 'O' : 'X',
)
const line = computed(() =>
  lines.find((row) =>
    row.every((i) => board.value[i] && board.value[i] === board.value[row[0]]),
  ),
)
const done = computed(() => !!line.value || board.value.every(Boolean))
const message = computed(() => {
  if (line.value) {
    const winner = board.value[line.value[0]]
    return solo.value
      ? winner === 'X'
        ? '你赢了！'
        : '电脑获胜'
      : winner + ' 获胜！'
  }
  return done.value
    ? '平局！'
    : solo.value
      ? '轮到你 · X'
      : '轮到 ' + turn.value
})
function reset(mode = solo.value) {
  solo.value = mode
  board.value = Array(9).fill('')
}
function move(i: number) {
  if (done.value || board.value[i]) return
  board.value[i] = turn.value
  if (!solo.value || done.value) return
  // Win first, then block the opponent. Leave room for a fork.
  for (const mark of ['O', 'X']) {
    for (const row of lines) {
      const free = row.find((j) => !board.value[j])
      if (
        free !== undefined &&
        row.filter((j) => board.value[j] === mark).length === 2
      ) {
        board.value[free] = 'O'
        return
      }
    }
  }
  const empty = board.value.map((_, j) => j).filter((j) => !board.value[j])
  const choice = empty.includes(4)
    ? 4
    : empty[Math.floor(Math.random() * empty.length)]
  board.value[choice] = 'O'
}
</script>
<template>
  <div class="arcade">
    <div class="stats">
      <button
        v-for="mode in [true, false]"
        :key="String(mode)"
        class="btn"
        :class="{ primary: solo === mode }"
        @click="reset(mode)"
      >
        {{ mode ? '人机' : '双人' }}
      </button>
      <span class="space"></span
      ><button class="btn" @click="reset()">重开</button>
    </div>
    <div class="board">
      <button
        v-for="(mark, i) in board"
        :key="i"
        :aria-label="'格子 ' + (i + 1) + ' ' + mark"
        :disabled="!!mark || done"
        :class="{ win: line?.includes(i) }"
        @click="move(i)"
      >
        <svg
          viewBox="0 0 60 60"
          aria-hidden="true"
          v-if="mark"
          fill="none"
          stroke-width="9"
          stroke-linecap="round"
        >
          <path
            v-if="mark === 'X'"
            stroke="#c2524f"
            d="M11 11L49 49M11 49L49 11"
          />
          <circle v-else stroke="#2974ac" r="22" cx="30" cy="30" />
        </svg>
      </button>
    </div>
    <p class="rule" aria-live="polite">
      <b>{{ message }}</b> · 横、竖或斜线连成三个获胜。
    </p>
  </div>
</template>
<style scoped>
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 5px;
  border: 4px solid #263959;
  border-radius: 14px;
  overflow: hidden;
  background: #263959;
  aspect-ratio: 1;
}
button:disabled {
  opacity: 1;
}
.board button {
  background: #fffaf0;
  touch-action: manipulation;
}
.board button:enabled:hover {
  background: #ffefd6;
}
.board button.win {
  background: #ffe287;
}
svg {
  width: 61%;
  animation: open 0.14s ease;
}
</style>
