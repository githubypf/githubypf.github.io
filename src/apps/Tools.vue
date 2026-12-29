<script setup lang="ts">
import { ref, computed, shallowRef, watch, defineAsyncComponent } from 'vue'
import { toolRequest, openStudio, openApp, activityLinks } from '../system'
import { copyLink } from '../context'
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
  Network,
  Quote,
  QrCode,
  Search,
  Blocks,
  ScanText,
  Paintbrush,
  FileText,
  Workflow,
  Code2,
} from 'lucide-vue-next'
defineProps<{ active: boolean }>()
const tools = [
  {
    id: 'ocr',
    name: '图片识字',
    hint: '提取中英文文字',
    icon: ScanText,
    color: '#bdebf4',
    component: defineAsyncComponent(() => import('../tools/ocr/Ocr.vue')),
  },
  {
    id: 'paint',
    name: '经典画图',
    hint: '画笔 · 截图标注',
    icon: Paintbrush,
    color: '#ffe4bd',
    component: defineAsyncComponent(() => import('../tools/paint/Paint.vue')),
  },
  {
    id: 'pdf',
    name: 'PDF 制作',
    hint: '图文排版 · 相册',
    icon: FileText,
    color: '#ffd1cc',
    component: defineAsyncComponent(() => import('../tools/pdf/Pdf.vue')),
  },
  {
    id: 'flow',
    name: '流程图',
    hint: '流程与时序图',
    icon: Workflow,
    color: '#cbcfff',
    component: defineAsyncComponent(() => import('../tools/flow/Flow.vue')),
  },
  {
    id: 'lab',
    name: '代码实验室',
    hint: '运行 HTML · CSS · JS',
    icon: Code2,
    color: '#c4e7fc',
    component: defineAsyncComponent(() => import('../tools/lab/Lab.vue')),
  },
  {
    id: 'mind',
    name: '思维导图',
    hint: '大纲变导图 · 导出',
    icon: Network,
    color: '#c4f1de',
    component: defineAsyncComponent(() => import('../tools/mind/Mind.vue')),
  },
  {
    id: 'card',
    name: '文字卡片',
    hint: '为喜欢的句子配图',
    icon: Quote,
    color: '#ffdae0',
    component: defineAsyncComponent(() => import('../tools/card/Card.vue')),
  },
  {
    id: 'qr',
    name: '二维码',
    hint: '生成 · 从图片识别',
    icon: QrCode,
    color: '#cde4ff',
    component: defineAsyncComponent(() => import('../tools/qr/Qr.vue')),
  },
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
const panel = ref<HTMLElement>()
const filter = ref('')
const groups = [
  { title: '全部', ids: [] },
  {
    title: '图像',
    ids: ['paint', 'swatches', 'color', 'compress', 'frame', 'beads', 'pixel'],
  },
  {
    title: '文档',
    ids: ['ocr', 'pdf', 'flow', 'mind', 'card', 'count', 'compare'],
  },
  { title: '开发', ids: ['lab', 'json', 'time', 'base', 'url', 'compare'] },
  { title: '日常', ids: ['wheel', 'qr', 'ocr', 'time', 'card'] },
]
const group = ref(0)
watch(filter, (value) => {
  if (value.trim()) group.value = 0
})
function chooseGroup(i: number) {
  filter.value = ''
  group.value = i
}
const words = new Map<string, string>(
  activityLinks.map((link) => [link.id, link.words]),
)
function find(t: { id: string; name: string; hint: string }) {
  if (group.value && !groups[group.value].ids.includes(t.id)) return false
  return [t.name, t.hint, t.id, words.get(t.id)]
    .join(' ')
    .toLowerCase()
    .includes(filter.value.trim().toLowerCase())
}
const matches = computed(() => tools.filter(find))
const photos = [
  {
    id: 'compress',
    name: '图片压缩',
    hint: '缩小尺寸 · 转格式',
    icon: ImageDown,
    color: '#c4eeff',
  },
  {
    id: 'frame',
    name: '拍立得',
    hint: '给照片贴张贴纸',
    icon: Camera,
    color: '#ffdeea',
  },
  {
    id: 'beads',
    name: '拼豆图纸',
    hint: '生成编号图 · 色卡',
    icon: Grid2x2,
    color: '#fff0af',
  },
  {
    id: 'pixel',
    name: '照片像素化',
    hint: '像素风 · 设为壁纸',
    icon: Blocks,
    color: '#d5deff',
  },
] as const
const images = computed(() => photos.filter(find))
function shareTool(id: string) {
  copyLink(location.origin + location.pathname + '#/app/tools/' + id)
}
const drafts = new Map<string, { source: string; mode: boolean }>()
function saveDraft() {
  if (tool.value && !tool.value.component)
    drafts.set(tool.value.id, { source: source.value, mode: mode.value })
}
function back() {
  saveDraft()
  tool.value = undefined
  if (location.hash.startsWith('#/app/tools/'))
    history.replaceState(null, '', '#/app/tools')
}
watch(
  id,
  () => {
    const viewport = panel.value?.closest('.content')
    if (viewport) viewport.scrollTop = 0
  },
  { flush: 'post' },
)
function select(t: (typeof tools)[number]) {
  saveDraft()
  const draft = drafts.get(t.id)
  tool.value = t
  mode.value = draft?.mode ?? false
  copy.value = ''
  source.value = draft?.source ?? (t.id === 'time' ? String(Date.now()) : '')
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
  <div ref="panel" class="panel toolbox">
    <template v-if="!tool">
      <header>
        <h2>工具箱</h2>
        <label
          ><Search :size="16" /><input
            v-model="filter"
            type="search"
            aria-label="查找工具"
            placeholder="查找工具"
        /></label>
        <button class="tasks" @click="openApp('tasks')">
          <Pixel name="tasks" />今日清单
        </button>
      </header>
      <nav class="tool-groups" aria-label="工具分类">
        <button
          v-for="(g, i) in groups"
          :key="g.title"
          :aria-pressed="group === i"
          @click="chooseGroup(i)"
        >
          {{ g.title }}
        </button>
        <small>{{ matches.length + images.length }} 项</small>
      </nav>
      <div class="tiles">
        <button
          v-for="t in matches"
          :key="t.id"
          :data-tool="t.id"
          class="tile"
          :style="{ background: t.color }"
          @click="select(t)"
        >
          <component :is="t.icon" :size="30" /><b>{{ t.name }}</b
          ><small>{{ t.hint }}</small>
        </button>
        <button
          v-for="t in images"
          :key="t.id"
          :data-tool="t.id"
          class="tile"
          :style="{ background: t.color }"
          @click="openStudio(t.id)"
        >
          <component :is="t.icon" :size="30" /><b>{{ t.name }}</b
          ><small>{{ t.hint }}</small>
        </button>
      </div>
      <p v-if="!matches.length && !images.length" class="none">
        没找到这个工具。<button @click="filter = ''">显示全部</button>
      </p>
      <small class="note">文本和图片仅在当前浏览器处理。</small>
    </template>
    <template v-else>
      <div class="row">
        <button @click="back"><ArrowLeft :size="18" />工具箱</button>
        / <b>{{ tool.name }}</b>
        <button
          class="share-tool"
          aria-label="复制工具链接"
          title="仅复制工具网址，不含输入内容"
          @click="shareTool(tool.id)"
        >
          <Link :size="15" /><span>复制工具链接</span>
        </button>
      </div>
      <template v-if="!tool.component">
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
    <KeepAlive>
      <component
        v-if="tool?.component"
        :is="tool.component"
        :key="tool.id"
        v-bind="['qr', 'ocr', 'paint'].includes(tool.id) ? { active } : {}"
      />
    </KeepAlive>
  </div>
</template>
<style scoped>
.toolbox {
  padding: clamp(12px, 2.8cqw, 22px);
}
header,
header label {
  display: flex;
  align-items: center;
}
header {
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
header h2 {
  margin: 0 auto 0 0;
}
header label {
  position: relative;
  width: min(34%, 216px);
}
header input {
  font-size: 14px;
  padding: 7px 8px 7px 32px;
}
header label svg {
  position: absolute;
  left: 10px;
  pointer-events: none;
}
.tasks {
  font-weight: 600;
  gap: 4px;
  font-size: 14px;
}
.tasks:hover,
.share-tool:hover,
.none button {
  color: #11689c;
}
.share-tool {
  margin-left: auto;
  font-size: 13px;
  color: #405979;
  padding: 2px 3px;
}
@container (max-width:390px) {
  .share-tool span {
    display: none;
  }
}
.none {
  margin: 32px auto;
  text-align: center;
}
.note {
  display: block;
  margin-top: 11px;
}
.tool-groups {
  display: flex;
  gap: clamp(2px, 1cqw, 9px);
  align-items: center;
  margin-bottom: 16px;
}
.tool-groups button {
  border-radius: 18px;
  font-weight: 600;
  font-size: 14px;
  padding: 6px clamp(8px, 2cqw, 16px);
  background: #e4ecf8;
}
.tool-groups button:hover {
  background: #d1e4ff;
}
.tool-groups [aria-pressed='true'] {
  color: white;
  background: #2c4161;
}
.tool-groups [aria-pressed='true']:hover {
  background: #1d2b46;
}
.tool-groups small {
  margin-left: auto;
}
@container (max-width:400px) {
  .tool-groups small {
    display: none;
  }
  .tool-groups button {
    flex: 1;
    padding-inline: 0;
    font-size: 13px;
  }
}
.tile {
  min-width: 0;
  min-height: 100px;
  padding: 10px 14px;
  gap: 4px;
  text-align: left;
}
.tile small {
  color: #3a465e;
}
@container (min-width:730px) {
  .tiles {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 13px;
  }
}
@container (max-width:480px) {
  header label {
    order: 1;
    width: 100%;
  }
  .tiles {
    gap: 10px;
  }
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
