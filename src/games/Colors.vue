<script setup lang="ts">
import { ref, computed } from 'vue'
import { Heart } from 'lucide-vue-next'
const level = ref(1),
  lives = ref(3),
  hue = ref(0),
  answer = ref(0),
  misses = ref<number[]>([])
const side = computed(() => Math.min(6, 3 + Math.floor((level.value - 1) / 3)))
const status = computed(() =>
  lives.value === 0 ? '挑战结束' : level.value > 12 ? '全部通关！' : '',
)
function shuffle() {
  hue.value = (hue.value + 80 + Math.floor(Math.random() * 200)) % 360
  answer.value = Math.floor(Math.random() * side.value ** 2)
  misses.value = []
}
function pick(index: number) {
  if (status.value || misses.value.includes(index)) return
  if (index === answer.value) {
    level.value++
    if (!status.value) shuffle()
  } else {
    misses.value.push(index)
    lives.value--
  }
}
function start() {
  level.value = 1
  lives.value = 3
  shuffle()
}
start()
</script>
<template>
  <div class="arcade">
    <div class="stats">
      <b>第 {{ Math.min(level, 12) }} / 12 关</b>
      <Heart
        v-for="i in 3"
        :key="i"
        :size="17"
        :fill="lives >= i ? '#fb6877' : '#dadfec'"
        stroke="#873849"
      />
      <span class="space"></span>
      <button class="btn" @click="start">
        {{ status ? '再玩一次' : '重开' }}
      </button>
    </div>
    <div
      class="colors"
      :style="{ gridTemplateColumns: 'repeat(' + side + ',1fr)' }"
    >
      <button
        v-for="i in side ** 2"
        :key="i"
        @click="pick(i - 1)"
        :aria-label="'色块 ' + i"
        :style="{
          background:
            'hsl(' +
            hue +
            ' 70% ' +
            (i - 1 === answer ? 58 + Math.max(5, 25 - level * 1.7) : 58) +
            '%)',
        }"
      >
        <span v-if="misses.includes(i - 1)">×</span
        ><span v-else-if="status && answer === i - 1">✓</span>
      </button>
    </div>
    <p class="rule" aria-live="polite">
      {{
        status
          ? status + ' · 通过 ' + (level - 1) + ' 关'
          : misses.length
            ? '再看一眼，找出颜色较浅的那一块。'
            : '找出颜色较浅的那一块，答错会消耗一颗心。'
      }}
    </p>
  </div>
</template>
<style scoped>
.colors {
  display: grid;
  gap: 5px;
  user-select: none;
  touch-action: manipulation;
}
.colors button {
  aspect-ratio: 1;
  min-width: 0;
  border-radius: 11%;
  border: 1px solid #2a35501a;
  box-shadow: inset 0 -3px #162c4915;
}
.colors span {
  font-size: 22px;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 5px #232345;
}
</style>
