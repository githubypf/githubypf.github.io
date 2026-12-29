<script setup lang="ts">
import { openApp } from '../system'
import {
  desk,
  desktopError,
  persist,
  selectedNote,
  currentNote,
  colors,
  addNote,
  removeNote,
} from '../desktop'
import { Plus, Trash2 } from 'lucide-vue-next'
</script>
<template>
  <div class="notes">
    <div class="actions">
      <select v-model="selectedNote" aria-label="选择便签">
        <option v-for="(n, i) in desk.notes" :value="n.id" :key="n.id">
          {{ i + 1 }} · {{ n.text.slice(0, 14) || '空白便签' }}
        </option>
      </select>
      <button class="journal" title="心情日历" @click="openApp('journal')">
        <Pixel name="journal" />日历
      </button>
      <button title="新建便签" @click="addNote"><Plus /></button>
      <button title="删除便签" @click="removeNote(currentNote)">
        <Trash2 :size="19" />
      </button>
    </div>
    <textarea
      v-model="currentNote.text"
      aria-label="便签内容"
      placeholder="写点什么…"
      :style="{ background: currentNote.color }"
    ></textarea>
    <div class="actions">
      <button v-if="desktopError" @click="persist">未保存，点此重试</button>
      <small v-else>仅保存到本机</small>
      <span class="space"></span>
      <button
        v-for="(color, i) in colors"
        :key="color"
        class="swatch"
        :title="'颜色 ' + (i + 1)"
        :style="{ background: color }"
        :aria-pressed="currentNote.color === color"
        @click="currentNote.color = color"
      ></button>
    </div>
  </div>
</template>
<style scoped>
.notes {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.actions {
  display: flex;
  padding: 10px;
  align-items: center;
  gap: 12px;
}
select {
  min-width: 0;
}
.journal {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: bold;
}
.journal .pixel {
  width: 23px;
}
textarea {
  flex: 1;
  resize: none;
  padding: 18px;
  border: 0;
  border-radius: 0;
  line-height: 2;
}
.swatch {
  width: 21px;
  height: 21px;
  border-radius: 50%;
  border: 1px solid #142b4850;
}
.swatch[aria-pressed='true'] {
  outline: 2px solid #395c83;
}
</style>
