<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'
import { Download, Play, RotateCcw, Square, Terminal } from 'lucide-vue-next'
import { windows } from '../../system'
import { page, example, type Snippet } from './document'

const tabs = ['html', 'css', 'js'] as const
const tab = ref<keyof Snippet>('html')
const code = reactive({ ...example })
const preview = ref(page(example, true))
const frame = ref<HTMLIFrameElement>()
const revision = ref(0)
const logs = ref<{ kind: string; text: string }[]>([])
const changed = computed(() => tabs.some((key) => code[key] !== example[key]))
const edited = computed(
  () => !!preview.value && preview.value !== page(code, true),
)
const status = computed(() =>
  !preview.value ? '已停止' : edited.value ? '有改动，待运行' : '预览中',
)

function run() {
  logs.value = []
  revision.value++
  preview.value = page(code, true)
}
function stop() {
  preview.value = ''
}
function reset() {
  if (
    changed.value &&
    !window.confirm('恢复示例会替换三个标签中的代码，继续吗？')
  )
    return
  Object.assign(code, example)
  tab.value = 'html'
  run()
}
function save() {
  const url = URL.createObjectURL(
    new Blob([page(code, false)], { type: 'text/html;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.download = '我的网页.html'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function clearLogs() {
  frame.value?.contentWindow?.postMessage('ypf-lab-clear', '*')
  logs.value = []
}
function receive(event: MessageEvent) {
  if (
    !preview.value ||
    !frame.value ||
    event.source !== frame.value.contentWindow ||
    event.origin !== 'null'
  )
    return
  const msg = event.data
  if (
    msg?.channel !== 'ypf-lab-log' ||
    typeof msg.text !== 'string' ||
    !['log', 'info', 'warn', 'error'].includes(msg.kind) ||
    logs.value.length >= 100
  )
    return
  logs.value.push({ kind: msg.kind, text: msg.text.slice(0, 1200) })
}
onMounted(() => window.addEventListener('message', receive))
onBeforeUnmount(() => window.removeEventListener('message', receive))
onDeactivated(stop)
watch(
  () => windows.tools?.hidden,
  (hidden) => {
    if (hidden) stop()
  },
)
</script>
<template>
  <section
    class="lab-tool"
    @keydown.ctrl.enter.prevent="run"
    @keydown.meta.enter.prevent="run"
  >
    <div class="actions">
      <button
        class="btn primary run"
        title="运行（Ctrl / ⌘ + Enter）"
        @click="run"
      >
        <Play :size="15" fill="currentColor" />运行
      </button>
      <button class="btn stop" :disabled="!preview" @click="stop">
        <Square :size="13" fill="currentColor" />停止
      </button>
      <button class="reset" @click="reset">
        <RotateCcw :size="14" />恢复示例
      </button>
      <button class="btn save" @click="save">
        <Download :size="16" />导出 HTML
      </button>
    </div>
    <div class="workbench">
      <div class="editor">
        <nav aria-label="代码语言">
          <button
            v-for="name in tabs"
            :key="name"
            :data-tab="name"
            :aria-pressed="tab === name"
            @click="tab = name"
          >
            {{ name.toUpperCase() }}
          </button>
        </nav>
        <textarea
          v-for="name in tabs"
          v-show="tab === name"
          :key="name"
          v-model="code[name]"
          :aria-label="name.toUpperCase() + ' 代码'"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          wrap="off"
        />
        <footer>
          <span>{{ code[tab].split('\n').length }} 行</span>Ctrl / ⌘ + Enter
          运行
        </footer>
      </div>
      <div class="output">
        <header>
          <b>网页预览</b
          ><span role="status" :class="{ running: preview && !edited }">{{
            status
          }}</span>
        </header>
        <iframe
          v-if="preview"
          ref="frame"
          :key="revision"
          title="网页预览"
          sandbox="allow-scripts"
          referrerpolicy="no-referrer"
          :srcdoc="preview"
        ></iframe>
        <button v-else class="empty" @click="run">
          <Play :size="18" />重新运行
        </button>
        <header>
          <Terminal :size="15" /><b>控制台</b
          ><span v-if="logs.length >= 100">已满，清空后继续</span>
          <button @click="clearLogs" :disabled="!logs.length">清空</button>
        </header>
        <div class="logs" role="log">
          <span v-if="!logs.length">这里显示 console.log 输出和报错</span>
          <div v-for="(log, i) in logs" :key="i" :class="log.kind">
            {{ log.text }}
          </div>
        </div>
      </div>
    </div>
    <p>
      只运行你信任的代码。预览不加载外部脚本、样式或图片，关闭工具箱前请导出。
    </p>
  </section>
</template>
<style scoped>
.lab-tool {
  font-size: 14px;
}
.actions,
nav,
header,
footer {
  display: flex;
  align-items: center;
  gap: 8px;
}
.actions {
  flex-wrap: wrap;
  margin-bottom: 15px;
  gap: 12px;
}
.reset {
  gap: 5px;
  margin-left: 4px;
}
.reset:hover,
header button:hover {
  color: #11689c;
}
.save,
header button,
header span {
  margin-left: auto;
}
.workbench {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.editor,
.output {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: clamp(345px, 52vh, 570px);
  border: 1.5px solid var(--ink);
  border-radius: 11px;
  min-width: 0;
}
.editor {
  background: #19263c;
  color: #ecf0ff;
}
nav {
  background: #243553;
  padding: 0 6px;
  gap: 0;
}
nav button {
  height: 39px;
  color: #c1d1e6;
  padding: 0 15px;
  font:
    bold 13px Consolas,
    monospace;
}
nav button[aria-pressed='true'] {
  background: #19263c;
  color: #ffdc81;
  box-shadow: inset 0 3px #ffcf63;
}
nav button:hover {
  color: white;
}
textarea,
.logs {
  font:
    14px/1.65 Consolas,
    'Courier New',
    monospace;
  user-select: text;
}
textarea {
  flex: 1;
  resize: none;
  color: #eff4ff;
  tab-size: 2;
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 14px;
  min-height: 0;
  caret-color: #ffdc81;
}
textarea:focus {
  box-shadow: inset 0 0 0 2px #93b4ed;
}
footer {
  justify-content: space-between;
  font-size: 12px;
  color: #c0d0e9;
  padding: 7px 12px;
  background: #23334d;
}
.output,
iframe {
  background: white;
}
header {
  padding: 8px 12px;
  background: #edf2fa;
  font-size: 13px;
}
header span {
  color: #875321;
  font-size: 12px;
}
header .running {
  color: #167558;
}
iframe,
.empty {
  width: 100%;
  border: 0;
  flex: 1;
  min-height: 0;
}
.empty {
  color: #48648a;
  gap: 6px;
  justify-content: center;
}
.logs {
  font-size: 13px;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  padding: 7px 12px;
  height: 76px;
}
.logs span,
p {
  color: #54617a;
}
.warn {
  color: #975307;
}
.error {
  color: #bd3449;
}
p {
  margin: 10px 0 0;
  font-size: 12px;
}
@container (max-width:680px) {
  .workbench {
    grid-template-columns: minmax(0, 1fr);
  }
  .editor {
    height: 282px;
  }
  .output {
    height: 389px;
  }
  .actions {
    gap: 9px;
  }
  .actions button {
    font-size: 13px;
    padding: 7px 8px;
  }
  .reset {
    margin-left: 0;
  }
}
@container (max-width:430px) {
  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .actions button {
    justify-content: center;
    margin: 0;
  }
}
</style>
