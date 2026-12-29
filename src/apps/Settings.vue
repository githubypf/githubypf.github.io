<script setup lang="ts">
import { prefs, initial, localError } from '../system'
import { picture, upload, removePicture } from '../wallpaper'
import { desk, resetLayout } from '../desktop'
const options = {
  pet: '桌面宠物',
  petHints: '桌宠互动与收菜提醒',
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
    <div class="upload">
      <label class="btn"
        >上传壁纸<input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          @change="upload"
      /></label>
      <button
        v-if="picture"
        class="btn"
        :class="{ primary: prefs.wall === 3 }"
        @click="prefs.wall = 3"
      >
        我的图片
      </button>
      <button v-if="picture" @click="removePicture">移除图片</button>
    </div>
    <small>图片仅保存在当前浏览器，最大 15 MB。</small>
    <label>显示桌面图标<input type="checkbox" v-model="desk.icons" /></label>
    <label v-for="(label, k) in options" :key="k"
      >{{ label }}<input type="checkbox" v-model="prefs[k]"
    /></label>
    <button
      class="btn"
      @click="Object.assign(prefs, initial, { text: prefs.text })"
    >
      恢复默认外观
    </button>
    <button class="btn" style="margin-left: 10px" @click="resetLayout">
      恢复默认布局
    </button>
    <p style="margin-top: 20px">
      <small>右键或长按打开菜单 · Alt + ` 切换窗口</small>
    </p>
    <small v-if="localError">当前浏览器无法保存设置</small>
  </div>
</template>
<style scoped>
.upload {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.upload label {
  margin: 0;
  cursor: pointer;
}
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
