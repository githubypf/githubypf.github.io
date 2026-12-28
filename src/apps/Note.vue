<script setup lang="ts">
import { prefs, localError } from '../system'
</script>
<template>
  <div style="display: flex; flex-direction: column; height: 100%">
    <textarea
      v-model="prefs.text"
      aria-label="便签内容"
      placeholder="写点什么…"
      style="
        resize: none;
        background: #fff6bc;
        border: 0;
        border-radius: 0;
        padding: 20px;
        line-height: 2;
        flex: 1;
      "
    ></textarea>
    <small style="padding: 8px 14px">{{
      localError
        ? '无法保存，请检查浏览器存储权限'
        : '仅保存在当前浏览器 · ' + prefs.text.length + ' 字符'
    }}</small>
  </div>
</template>
