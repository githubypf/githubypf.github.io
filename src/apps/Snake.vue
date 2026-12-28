<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
const props = defineProps<{ active: boolean }>()
const snake = ref([210, 209, 208]),
  food = ref(215),
  state = ref('开始')
let dir = 1,
  next = 1,
  timer: number
const arrows = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight']
const steps = [-1, -20, 20, 1]
function move(i: number) {
  if (state.value === '继续' || state.value === '开始') toggle()
  if (steps[i] !== -dir) next = steps[i]
}
function toggle() {
  if (!state.value) {
    state.value = '继续'
    return
  }
  if (state.value !== '继续') {
    snake.value = [210, 209, 208]
    food.value = 215
    dir = next = 1
  }
  state.value = ''
}
function tick() {
  if (state.value || !props.active) return
  dir = next
  const old = snake.value[0],
    head = old + dir
  const eat = head === food.value
  if (
    head < 0 ||
    head >= 400 ||
    Math.abs((old % 20) - (head % 20)) > 1 ||
    snake.value.slice(0, eat ? undefined : -1).includes(head)
  ) {
    state.value = '游戏结束 · 重玩'
    return
  }
  snake.value.unshift(head)
  if (!eat) snake.value.pop()
  else {
    const pool = Array.from({ length: 400 }, (_, i) => i).filter(
      (i) => !snake.value.includes(i),
    )
    if (pool.length === 0) state.value = '通关 · 重玩'
    else food.value = pool[Math.floor(Math.random() * pool.length)]
  }
}
function keys(e: KeyboardEvent) {
  if (!props.active || !arrows.includes(e.key)) return
  e.preventDefault()
  move(arrows.indexOf(e.key))
}
function pause() {
  if (!state.value) state.value = '继续'
}
watch(
  () => props.active,
  (a) => {
    if (!a) pause()
  },
)
onMounted(() => {
  timer = window.setInterval(tick, 165)
  window.addEventListener('keydown', keys)
  window.addEventListener('blur', pause)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('keydown', keys)
  window.removeEventListener('blur', pause)
})
</script>
<template>
  <div style="max-width: 300px; margin: auto">
    <div class="row">
      <b>分数 {{ snake.length - 3 }}</b
      ><span class="space"></span
      ><button class="btn primary" @click="toggle">
        {{ state || '暂停' }}
      </button>
    </div>
    <div class="board">
      <i
        v-for="n in 400"
        :key="n"
        :class="{
          body: snake.includes(n - 1),
          head: snake[0] === n - 1,
          apple: food === n - 1,
        }"
      ></i>
    </div>
    <div class="row pad">
      <button
        v-for="(arrow, i) in arrows"
        :key="arrow"
        class="btn"
        @click="move(i)"
      >
        {{ '←↑↓→'[i] }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.board {
  display: grid;
  grid-template-columns: repeat(20, 1fr);
  aspect-ratio: 1;
  background: #21334c;
  border: 4px solid #14243c;
}
i {
  border: 1px solid #ffffff05;
}
.body {
  background: #60dd8e;
  border-color: #1b7050;
}
.head {
  background: #ffe575;
}
.apple {
  background: #ff6262;
}
.pad {
  justify-content: center;
  margin-top: 12px;
}
.pad button {
  font-size: 20px;
  touch-action: manipulation;
}
</style>
