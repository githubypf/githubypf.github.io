<script setup lang="ts">
import { prefs, initial, localError } from '../system'
import { picture, upload, removePicture } from '../wallpaper'
import { desk, desktopError, resetLayout } from '../desktop'
import {
  classic,
  landscapes,
  openScenery,
  Field,
  Bay,
  nextScene,
  landscape,
} from '../scenery'
import { Maximize } from 'lucide-vue-next'
function resetAppearance() {
  const { text, petName, fish } = prefs
  Object.assign(prefs, structuredClone(initial), { text, petName, fish })
}
const options = {
  pet: '桌面宠物',
  petHints: '桌宠、收菜与蝴蝶提醒',
  clock: '桌面时钟',
  note: '桌面便签（电脑端）',
  animation: '桌面、桌宠和壁纸动效',
}
</script>
<template>
  <div class="panel">
    <div class="scene-title">
      <h3>桌面壁纸</h3>
      <button class="btn launch-clock" @click="openScenery">
        <Maximize :size="15" />风景时钟
      </button>
    </div>
    <div class="tiles">
      <button
        v-for="(label, i) in classic"
        :key="i"
        :class="'wall' + i"
        :aria-pressed="prefs.wall === i"
        @click="prefs.wall = i"
      >
        <i class="wallpaper"></i>{{ label }}
      </button>
      <button
        v-for="scene in landscapes"
        :key="scene.id"
        :aria-pressed="prefs.wall === scene.id"
        @click="prefs.wall = scene.id"
      >
        <i class="preview"
          ><component :is="scene.art" :moving="false" aria-hidden="true" /></i
        >{{ scene.title }}
      </button>
      <button :aria-pressed="prefs.wall === 6" @click="prefs.wall = 6">
        <i class="preview"
          ><Field :moving="false" :progress="0.12" aria-hidden="true" /><Bay
            class="evening"
            :moving="false"
            :progress="0.2"
            aria-hidden="true" /></i
        >跟随昼夜
      </button>
    </div>
    <small v-if="prefs.wall === 6" role="status" class="sun-hours"
      >当前为{{ landscape?.title }}，按本地时间 {{ nextScene }}。</small
    >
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
    <button class="btn" @click="resetAppearance">恢复默认外观</button>
    <button class="btn" style="margin-left: 10px" @click="resetLayout">
      恢复默认布局
    </button>
    <p style="margin-top: 20px">
      <small>右键或长按打开菜单 · Alt + ` 切换窗口</small>
    </p>
    <small v-if="localError || desktopError">当前浏览器无法保存设置</small>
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
.scene-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.scene-title h3 {
  margin: 0;
}
.launch-clock {
  font-size: 13px;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 13px;
}
.tiles button {
  min-width: 0;
  flex-direction: column;
  font-size: 13px;
  font-weight: bold;
}
.tiles i {
  z-index: 0;
  position: relative;
  display: block;
  overflow: hidden;
  inset: auto;
  width: 100%;
  aspect-ratio: 1.82;
  border: 2px solid transparent;
  border-radius: 8px;
}
.preview svg {
  position: absolute;
  inset: 0;
}
.evening {
  clip-path: polygon(58% 0, 100% 0, 100% 100%, 42% 100%);
}
.sun-hours {
  display: block;
  margin-bottom: 10px;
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
