<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { apps, openApp } from '../system'
const line = ref(''),
  history = ref(['YPF OS v1.0', '输入 help 查看命令。']),
  field = ref<HTMLInputElement>()
async function run() {
  const cmd = line.value.trim().toLowerCase()
  history.value.push('ypf:~$ ' + line.value)
  line.value = ''
  if (cmd === 'clear') history.value = []
  else if (cmd === 'help')
    history.value.push(
      'ls     列出可用应用',
      'clear  清屏',
      'date   当前时间',
      '直接输入应用名启动，例如 games',
    )
  else if (cmd === 'ls')
    history.value.push(...apps.map((a) => a.id.padEnd(12) + a.title))
  else if (cmd === 'date') history.value.push(new Date().toLocaleString())
  else if (apps.some((a) => a.id === cmd)) openApp(cmd)
  else if (cmd) history.value.push('没有这个命令。试试 help')
  await nextTick()
  field.value?.scrollIntoView({ block: 'nearest' })
}
</script>
<template>
  <div class="console" @click="field?.focus()">
    <div v-for="(text, i) in history" :key="i">{{ text }}</div>
    <label
      >ypf:~$
      <input
        ref="field"
        autofocus
        autocomplete="off"
        spellcheck="false"
        v-model="line"
        @keydown.enter="run"
    /></label>
  </div>
</template>
<style scoped>
.console {
  min-height: 100%;
  padding: 16px;
  background: #1a2138;
  color: #def1ff;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font:
    15px/1.8 Consolas,
    monospace;
}
label {
  display: flex;
  color: #8fffc2;
}
input {
  flex: 1;
  min-width: 0;
  color: white;
  background: none;
  border: 0;
  padding: 0;
  box-shadow: none;
}
</style>
