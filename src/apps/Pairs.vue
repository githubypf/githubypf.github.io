<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
const faces = [
  'mac',
  'github',
  'tools',
  'folder',
  'terminal',
  'note',
  'games',
  'settings',
]
const cards = ref<string[]>([]),
  revealed = ref<number[]>([]),
  matched = ref<number[]>([]),
  turns = ref(0)
let timeout: number
function start() {
  clearTimeout(timeout)
  const pack = [...faces, ...faces]
  for (let i = pack.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = pack[i]
    pack[i] = pack[j]
    pack[j] = temp
  }
  cards.value = pack
  revealed.value = []
  matched.value = []
  turns.value = 0
}
function flip(i: number) {
  if (
    revealed.value.length === 2 ||
    revealed.value.includes(i) ||
    matched.value.includes(i)
  )
    return
  revealed.value.push(i)
  if (revealed.value.length < 2) return
  turns.value++
  if (cards.value[revealed.value[0]] === cards.value[i]) {
    matched.value.push(...revealed.value)
    revealed.value = []
  } else timeout = window.setTimeout(() => (revealed.value = []), 750)
}
start()
onUnmounted(() => clearTimeout(timeout))
</script>
<template>
  <div class="pairs">
    <div class="row">
      <b
        >{{
          matched.length === 16
            ? '通关！'
            : '已配对 ' + matched.length / 2 + '/8'
        }}
        · {{ turns }} 回合</b
      ><span class="space"></span
      ><button class="btn" @click="start">重新开始</button>
    </div>
    <div class="grid">
      <button
        v-for="(face, i) in cards"
        :key="i"
        class="btn"
        :class="{ done: matched.includes(i) }"
        @click="flip(i)"
        :aria-label="'翻牌 ' + (i + 1)"
      >
        <Pixel
          v-if="matched.includes(i) || revealed.includes(i)"
          :name="face"
        /><span v-else>?</span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.pairs {
  max-width: 342px;
  margin: auto;
}
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.grid button {
  aspect-ratio: 1;
  padding: 0;
  background: #dfd2ff;
  font: 25px var(--pixel);
}
.grid .done {
  background: #ceefd7;
}
.pixel {
  width: 64%;
}
</style>
