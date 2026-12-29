<script setup lang="ts">
import { ref, computed, shallowRef, watch, defineAsyncComponent } from 'vue'
import { toolRequest, openStudio, openApp, activityLinks } from '../system'
import { copyLink } from '../context'
import { useToolPins } from '../tools/pins'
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
  PanelsTopLeft,
  Star,
  SearchX,
  X,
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
    id: 'collage',
    name: '照片拼贴',
    hint: '多图拼接 · 拼图',
    icon: PanelsTopLeft,
    color: '#ffe0e8',
    component: defineAsyncComponent(
      () => import('../tools/collage/Collage.vue'),
    ),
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
const search = ref<HTMLInputElement>()
const categories: Record<string, string[]> = {
  图像: [
    'paint',
    'collage',
    'swatches',
    'color',
    'compress',
    'frame',
    'beads',
    'pixel',
  ],
  文档: ['ocr', 'pdf', 'flow', 'mind', 'card', 'count', 'compare'],
  开发: ['lab', 'json', 'time', 'base', 'url', 'compare'],
  日常: ['wheel', 'qr', 'ocr', 'time', 'card'],
}
const groups = ['全部', '星标', ...Object.keys(categories)]
const group = ref('全部')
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
const catalogue = [...tools, ...photos.map((t) => ({ ...t, studio: true }))]
type Entry = (typeof catalogue)[number]
const { pins, togglePin } = useToolPins(catalogue.map((t) => t.id))
const words = new Map<string, string>(
  activityLinks.map((link) => [link.id, link.words]),
)
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().trim()
const index = catalogue.map((t) => {
  const tags = Object.keys(categories).filter((k) =>
    categories[k].includes(t.id),
  )
  const text = normalize(
    [t.name, t.hint, t.id, words.get(t.id), ...tags].join(' '),
  )
  return { t, text: text + ' ' + text.replace(/[\s·]+/g, '') }
})
const results = computed(() => {
  const terms = normalize(filter.value).split(/\s+/)
  return index
    .filter(({ text }) => terms.every((term) => text.includes(term)))
    .map(({ t }) => t)
})
const matches = computed(() =>
  results.value
    .filter(
      (t) =>
        group.value === '全部' ||
        (group.value === '星标'
          ? pins.has(t.id)
          : categories[group.value].includes(t.id)),
    )
    .sort((a, b) => (pins.get(b.id) ?? 0) - (pins.get(a.id) ?? 0)),
)
function launch(t: Entry) {
  if ('studio' in t) openStudio(t.id)
  else select(t)
}
function clearSearch() {
  filter.value = ''
  search.value?.focus()
}
function submitSearch(event: KeyboardEvent) {
  if (!event.isComposing && filter.value.trim() && matches.value.length === 1)
    launch(matches.value[0])
}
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
        <div class="lookup">
          <Search :size="16" />
          <input
            ref="search"
            v-model="filter"
            type="search"
            aria-label="查找工具"
            :placeholder="
              group === '全部' ? '查找工具或功能' : '在' + group + '中查找'
            "
            @keydown.enter="submitSearch"
          />
          <button v-if="filter" aria-label="清空搜索" @click="clearSearch">
            <X :size="16" />
          </button>
        </div>
        <button class="tasks" @click="openApp('tasks')">
          <Pixel name="tasks" />今日清单
        </button>
      </header>
      <nav class="tool-groups" aria-label="工具分类">
        <button
          v-for="g in groups"
          :key="g"
          :aria-pressed="group === g"
          @click="group = g"
        >
          <Star v-if="g === '星标'" :size="14" fill="#ffce53" />{{ g }}
        </button>
        <small role="status">{{ matches.length }} 项</small>
      </nav>
      <div v-if="matches.length" class="tiles">
        <div v-for="t in matches" :key="t.id" class="tool-entry">
          <button
            :data-tool="t.id"
            class="tile"
            :style="{ background: t.color }"
            @click="launch(t)"
          >
            <component :is="t.icon" :size="30" />
            <b>{{ t.name }}</b>
            <small>{{ t.hint }}</small>
          </button>
          <button
            class="pin"
            :data-pin="t.id"
            :aria-label="(pins.has(t.id) ? '取消星标 ' : '星标 ') + t.name"
            :title="pins.has(t.id) ? '取消星标' : '星标并置顶'"
            :aria-pressed="pins.has(t.id)"
            @click="togglePin(t.id)"
          >
            <Star :size="18" :fill="pins.has(t.id) ? '#ffca35' : 'none'" />
          </button>
        </div>
      </div>
      <div v-else class="none" role="status">
        <template v-if="!filter.trim()">
          <Star :size="32" fill="#ffdc72" />
          <b>还没有星标工具</b>
          <span>点卡片右上角的星星，把常用工具排到前面。</span>
          <button @click="group = '全部'">浏览全部工具</button>
        </template>
        <template v-else>
          <SearchX :size="32" />
          <b>{{
            group === '全部'
              ? '没有匹配的工具'
              : '「' + group + '」中没有匹配的工具'
          }}</b>
          <button v-if="results.length" @click="group = '全部'">
            查看全部 {{ results.length }} 个匹配项
          </button>
          <span v-else>试试更短的关键词，比如「图片」或「PDF」。</span>
          <button @click="clearSearch">清空搜索</button>
        </template>
      </div>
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
.lookup {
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
.lookup {
  position: relative;
  width: min(43%, 250px);
}
header input {
  font-size: 14px;
  padding: 7px 35px 7px 32px;
}
header input::-webkit-search-cancel-button {
  appearance: none;
}
.lookup > svg {
  position: absolute;
  left: 10px;
  pointer-events: none;
}
.lookup button {
  position: absolute;
  right: 1px;
  width: 34px;
  height: 34px;
  border-radius: 7px;
}
.lookup button:hover {
  background: #e4ecf8;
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
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: 32px auto;
  text-align: center;
}
.none button {
  font-weight: 600;
  min-height: 34px;
}
.none span {
  font-size: 14px;
  color: #53627b;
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
  gap: 4px;
  min-height: 34px;
  white-space: nowrap;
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
@container (max-width:500px) {
  .tool-groups small {
    display: none;
  }
  .tool-groups button {
    flex: 1;
    padding-inline: 0;
    font-size: clamp(13px, 3.8cqw, 14px);
  }
}
@container (max-width:390px) {
  .tool-groups svg {
    display: none;
  }
}
.tool-entry {
  position: relative;
  min-width: 0;
  display: grid;
}
.pin {
  position: absolute;
  right: 2px;
  top: 2px;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  color: #354969;
  opacity: 0.75;
}
.pin:hover,
.pin:focus-visible,
.pin[aria-pressed='true'] {
  opacity: 1;
  color: var(--ink);
}
.pin:hover,
.pin:focus-visible {
  background: #ffffff75;
}
.pin[aria-pressed='true'] svg {
  filter: drop-shadow(0 1px 0 #ffffffa9);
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
  .lookup {
    order: 1;
    width: 100%;
  }
  header input {
    font-size: 16px;
  }
  header {
    gap: 8px;
    margin-bottom: 10px;
  }
  .tool-groups {
    margin-bottom: 12px;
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
