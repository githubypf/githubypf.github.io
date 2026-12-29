<script setup lang="ts">
import { ref, computed, shallowRef, watch } from 'vue'
import { toolRequest, openStudio } from '../system'
import Wheel from '../tools/Wheel.vue'
import Compare from '../tools/Compare.vue'
import Swatches from '../tools/Swatches.vue'
import {
  Braces,
  Clock,
  Link,
  FileCode,
  Text,
  Palette,
  ArrowLeft,
  Dices,
  FileDiff,
  SwatchBook,
  ImageDown,
  Grid2x2,
  Camera,
} from 'lucide-vue-next'
const tools = [
  {
    id: 'wheel',
    name: '决定转盘',
    hint: '帮你拿个主意',
    icon: Dices,
    color: '#ffdbb0',
    component: Wheel,
  },
  {
    id: 'compare',
    name: '文本对比',
    hint: '逐行查看增删',
    icon: FileDiff,
    color: '#c9f3dc',
    component: Compare,
  },
  {
    id: 'swatches',
    name: '配色灵感',
    hint: '生成配色 · 锁色',
    icon: SwatchBook,
    color: '#f3d9ff',
    component: Swatches,
  },
  {
    id: 'json',
    name: 'JSON 格式化',
    hint: '美化 · 压缩 · 校验',
    icon: Braces,
    color: '#d5ebff',
  },
  {
    id: 'time',
    name: '时间戳',
    hint: '秒 / 毫秒与本地时间',
    icon: Clock,
    color: '#ffedc1',
  },
  {
    id: 'base',
    name: 'Base64',
    hint: 'UTF-8 文本编解码',
    icon: FileCode,
    color: '#dfd9ff',
  },
  {
    id: 'url',
    name: 'URL 编解码',
    hint: '转义网址参数',
    icon: Link,
    color: '#c4f3e5',
  },
  {
    id: 'count',
    name: '字数统计',
    hint: '字符 · 汉字 · 单词',
    icon: Text,
    color: '#ffdce3',
  },
  {
    id: 'color',
    name: '颜色转换',
    hint: '拾色 · HEX 转 RGB',
    icon: Palette,
    color: '#ffe3c3',
  },
]
const tool = shallowRef<(typeof tools)[number]>(),
  source = ref(''),
  color = ref('#488aff'),
  mode = ref(false),
  copy = ref('')
const id = computed(() => tool.value?.id)
function select(t: (typeof tools)[number]) {
  tool.value = t
  mode.value = false
  copy.value = ''
  source.value = t.id === 'time' ? String(Date.now()) : ''
}
watch(
  toolRequest,
  (id) => {
    const target = tools.find((t) => t.id === id)
    if (!target) return
    if (tool.value !== target) select(target)
    toolRequest.value = ''
  },
  { immediate: true },
)
function convert() {
  const s = source.value
  if (id.value === 'color')
    return (
      color.value.toUpperCase() +
      '\nrgb(' +
      color.value
        .slice(1)
        .match(/../g)!
        .map((x) => parseInt(x, 16))
        .join(', ') +
      ')'
    )
  if (!s) return ''
  switch (id.value) {
    case 'json':
      return JSON.stringify(JSON.parse(s), null, mode.value ? 0 : 2)
    case 'url':
      return mode.value ? decodeURIComponent(s) : encodeURIComponent(s)
    case 'base': {
      if (mode.value)
        return new TextDecoder('utf-8', { fatal: true }).decode(
          Uint8Array.from(atob(s), (x) => x.charCodeAt(0)),
        )
      let bytes = ''
      for (const byte of new TextEncoder().encode(s))
        bytes += String.fromCharCode(byte)
      return btoa(bytes)
    }
    case 'count':
      return [
        '字符数：' + [...s].length,
        '汉字数：' + (s.match(/\p{Script=Han}/gu) || []).length,
        '英文单词：' + (s.match(/[a-z]+/gi) || []).length,
        '行数：' + s.split('\n').length,
      ].join('\n')
    case 'time': {
      const raw = s.trim()
      const d = /^-?\d+$/.test(raw)
        ? new Date(Number(raw) * (raw.replace('-', '').length <= 10 ? 1000 : 1))
        : new Date(raw)
      if (!Number.isFinite(d.getTime())) throw Error()
      return (
        '本地：' +
        d.toLocaleString() +
        '\nUTC：' +
        d.toISOString() +
        '\n秒：' +
        Math.floor(d.getTime() / 1000) +
        '\n毫秒：' +
        d.getTime()
      )
    }
    default:
      return ''
  }
}
const output = computed(() => {
  try {
    return { value: convert(), error: false }
  } catch {
    return { value: '输入格式有误，请检查内容或转换方向。', error: true }
  }
})
async function paste() {
  try {
    await navigator.clipboard.writeText(output.value.value)
    copy.value = '已复制'
  } catch {
    copy.value = '请手动选择复制'
  }
  setTimeout(() => (copy.value = ''), 1700)
}
</script>
<template>
  <div class="panel">
    <template v-if="!tool">
      <h2>工具箱</h2>
      <p class="muted">所有处理都在当前浏览器完成。</p>
      <div class="tiles">
        <button
          v-for="t in tools"
          :key="t.id"
          class="tile"
          :style="{ background: t.color }"
          @click="select(t)"
        >
          <component :is="t.icon" :size="30" /><b>{{ t.name }}</b
          ><small>{{ t.hint }}</small>
        </button>
        <button
          class="tile"
          style="background: #c4eeff"
          @click="openStudio('compress')"
        >
          <ImageDown :size="30" /><b>图片压缩</b
          ><small>缩小尺寸 · 转格式</small>
        </button>
        <button
          class="tile"
          style="background: #ffdeea"
          @click="openStudio('frame')"
        >
          <Camera :size="30" /><b>拍立得</b><small>给照片贴张贴纸</small>
        </button>
        <button
          class="tile"
          style="background: #fff0af"
          @click="openStudio('beads')"
        >
          <Grid2x2 :size="30" /><b>拼豆图纸</b><small>生成编号图 · 色卡</small>
        </button>
      </div>
    </template>
    <template v-else>
      <div class="row">
        <button @click="tool = undefined">
          <ArrowLeft :size="18" />工具箱
        </button>
        / <b>{{ tool.name }}</b>
      </div>
      <component v-if="tool.component" :is="tool.component" />
      <template v-else>
        <div class="row" v-if="['json', 'base', 'url'].includes(id!)">
          <button class="btn" :class="{ primary: !mode }" @click="mode = false">
            {{ id === 'json' ? '格式化' : '编码' }}
          </button>
          <button class="btn" :class="{ primary: mode }" @click="mode = true">
            {{ id === 'json' ? '压缩' : '解码' }}
          </button>
        </div>
        <input
          v-if="id === 'color'"
          type="color"
          aria-label="选择颜色"
          v-model="color"
          style="height: 100px"
        />
        <template v-else>
          <textarea
            :rows="id === 'time' ? 2 : 5"
            v-model="source"
            :placeholder="
              id === 'time'
                ? '输入时间戳或日期，如 2026-01-01T12:00:00'
                : '在这里输入或粘贴内容…'
            "
            spellcheck="false"
          ></textarea>
        </template>
        <small v-if="id === 'json'"
          >超长整数可能丢失精度，建议将数字 ID 写成字符串。</small
        >
        <div class="row" style="margin-top: 12px">
          输出<span class="space"></span>
          <button
            v-if="id === 'time'"
            class="btn"
            @click="source = String(Date.now())"
          >
            现在
          </button>
          <button
            class="btn primary"
            :disabled="!output.value || output.error"
            @click="paste"
          >
            {{ copy || '复制结果' }}
          </button>
        </div>
        <textarea
          readonly
          aria-label="输出内容"
          :value="output.value"
          rows="6"
          :style="{ color: output.error ? '#bc3443' : '' }"
        ></textarea>
      </template>
    </template>
  </div>
</template>
<style scoped>
.tile {
  min-height: 110px;
  padding: 12px 16px;
}
@container (max-width:480px) {
  .tile {
    min-width: 0;
    padding: 10px;
  }
  .tile b {
    font-size: 15px;
  }
  .tile small {
    font-size: 12px;
  }
}
textarea {
  font:
    15px/1.6 Consolas,
    monospace;
  resize: vertical;
  display: block;
}
</style>
