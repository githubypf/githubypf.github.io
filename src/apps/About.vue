<script setup lang="ts">
import { github, openApp } from '../system'
import { openBook } from '../passport/pages'
</script>
<template>
  <div class="panel about">
    <Pixel name="mac" />
    <h2>Hi, 我是 YPF !</h2>
    <p>
      欢迎来到我的像素桌面。这里收藏了我写的文章、常用的小工具，还有几款可以随时开一局的小游戏。
    </p>
    <div class="row">
      <button class="btn primary" @click="openApp('blog')">读读文章</button>
      <button class="btn" @click="openBook('tickets')">随心逛逛</button>
      <a class="btn" :href="github" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
    <small>YPF OS v2.0 · 按 Ctrl / ⌘ + K 搜索应用</small>
  </div>
</template>
<style scoped>
.about {
  text-align: center;
  padding: 26px;
}
.pixel {
  width: 74px;
}
.row {
  flex-wrap: wrap;
  justify-content: center;
  margin: 20px auto;
}
</style>
