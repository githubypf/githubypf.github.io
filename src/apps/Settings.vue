<script setup lang="ts">
import { prefs, initial, localError } from '../system'
const options = {
  clock: '桌面时钟',
  note: '桌面便签（电脑端）',
  animation: '窗口和图标动效',
}
</script>
<template>
  <div class="panel">
    <h3>壁纸色调</h3>
    <div class="row">
      <button
        v-for="(label, i) in ['夏日', '樱色', '暮蓝']"
        :key="i"
        :class="'wall' + i"
        :aria-pressed="prefs.wall === i"
        @click="prefs.wall = i"
      >
        <i class="wallpaper"></i>{{ label }}
      </button>
    </div>
    <label v-for="(label, k) in options" :key="k"
      >{{ label }}<input type="checkbox" v-model="prefs[k]"
    /></label>
    <button
      class="btn"
      @click="Object.assign(prefs, initial, { text: prefs.text })"
    >
      恢复默认外观
    </button>
    <small v-if="localError">当前浏览器无法保存设置</small>
  </div>
</template>
<style scoped>
.row button {
  flex: 1;
  flex-direction: column;
  font-size: 13px;
  font-weight: bold;
}
i.wallpaper {
  z-index: 0;
  position: static;
  width: 100%;
  aspect-ratio: 1.55;
  border: 2px solid transparent;
  border-radius: 8px;
}
[aria-pressed='true'] i {
  border-color: white;
  outline: 3px solid #337ede;
}
label {
  display: flex;
  justify-content: space-between;
  margin: 16px 0;
}
input {
  width: 18px;
  height: 18px;
}
</style>
