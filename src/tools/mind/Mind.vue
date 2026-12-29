<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Download, FolderOpen, PanelLeft, Undo2, X } from 'lucide-vue-next'
import { outline, readOutline } from './outline'
import { saveFile } from './download'
import Board from './Board.vue'

const example = `# 周末去野餐
## 去哪里
- 湖畔草坪
- 松林步道
## 带什么
- 午餐
  - 三明治
  - 水果茶
- 野餐垫
## 玩什么
- 放风筝
- 拍合照`
const source = ref(example)
const backup = ref('')
const editing = ref(true)
const editor = ref<HTMLTextAreaElement>()
const board = ref<InstanceType<typeof Board>>()
const tree = computed(() => outline(source.value))
const busy = ref(false)
const picker = ref<HTMLInputElement>()
const reading = ref(false)
const feedback = ref('')
watch(source, () => {
  feedback.value = ''
})

function replace(text: string) {
  backup.value = source.value
  source.value = text
  nextTick(() => editor.value?.select())
}
async function loadFile() {
  const file = picker.value?.files?.[0]
  if (!file || reading.value) return
  picker.value!.value = ''
  const before = source.value
  reading.value = true
  feedback.value = ''
  try {
    const text = await readOutline(file)
    if (before !== source.value) {
      feedback.value = '读取时大纲有改动，已保留当前内容，请重新打开文件。'
      return
    }
    editing.value = true
    replace(text)
  } catch (error) {
    feedback.value = (error as Error).message
  } finally {
    reading.value = false
  }
}
async function save(format: 'png' | 'svg' | 'md') {
  if (busy.value) return
  busy.value = true
  feedback.value = ''
  try {
    if (format === 'md')
      saveFile(
        new Blob([source.value], { type: 'text/markdown;charset=utf-8' }),
        'md',
      )
    else await board.value?.save(format)
  } catch {
    feedback.value =
      format === 'png'
        ? '导出失败，请尝试 SVG 格式。'
        : '未能下载文件，请重试。'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="mind-tool">
    <div class="toolbar">
      <button
        class="toggle"
        :aria-pressed="editing"
        @click="editing = !editing"
      >
        <PanelLeft :size="16" />{{ editing ? '收起编辑' : '编辑大纲' }}
      </button>
      <input
        ref="picker"
        hidden
        type="file"
        accept=".md,.markdown,.txt"
        @change="loadFile"
      />
      <button
        class="open-file"
        :disabled="reading"
        title="打开本机 Markdown 或 TXT 文件（UTF-8）"
        @click="picker?.click()"
      >
        <FolderOpen :size="16" />打开大纲
      </button>
      <span></span>
      <button
        v-for="format in ['png', 'svg', 'md'] as const"
        :key="format"
        class="btn"
        :class="{ primary: format === 'png' }"
        :disabled="busy || (format === 'md' ? !source.trim() : !tree.root)"
        :title="
          format === 'md'
            ? '下载完整可编辑大纲 .md'
            : '导出当前展开的完整导图为 ' + format.toUpperCase()
        "
        @click="save(format)"
      >
        <Download :size="15" />{{ format.toUpperCase() }}
      </button>
    </div>
    <div class="workspace" :class="{ wide: !editing }">
      <div v-show="editing" class="source">
        <div class="edit-bar">
          <label for="mind-input">大纲</label>
          <button
            v-if="backup"
            title="恢复上次替换前的大纲"
            @click="replace(backup)"
          >
            <Undo2 :size="14" />恢复
          </button>
          <button v-if="source !== example" @click="replace(example)">
            示例
          </button>
          <button v-if="source" @click="replace('')">
            <X :size="14" />清空
          </button>
        </div>
        <textarea
          id="mind-input"
          ref="editor"
          v-model="source"
          spellcheck="false"
          placeholder="# 我的主题&#10;## 分支标题&#10;- 一个想法&#10;  - 更多细节"
        ></textarea>
        <small>用 # 写标题，用 - 和空格缩进分层。</small>
      </div>
      <Board v-if="tree.root" ref="board" :root="tree.root" />
      <div v-else class="hint" role="status">
        {{
          tree.message ||
          (editing ? '在大纲里写下一个主题吧。' : '点「编辑大纲」开始。')
        }}
      </div>
    </div>
    <small role="status" :class="{ error: feedback }">{{
      feedback || '点分支折叠，拖动平移。MD 保留完整大纲。'
    }}</small>
  </div>
</template>
<style scoped>
.mind-tool {
  container-type: inline-size;
  font-size: 13px;
  color: #23334c;
}
.toolbar,
.edit-bar {
  display: flex;
  gap: 8px;
  align-items: center;
}
.toolbar {
  margin-bottom: 12px;
}
.toolbar span {
  flex: 1;
}
.toolbar .btn {
  padding: 5px 9px;
}
.toggle,
.open-file {
  font-weight: bold;
  color: #31568e;
  gap: 5px;
  white-space: nowrap;
}
.workspace {
  display: grid;
  grid-template-columns: minmax(197px, 30%) minmax(0, 1fr);
  gap: 12px;
}
.workspace.wide {
  grid-template-columns: minmax(0, 1fr);
}
.source {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #fff;
  border: 1px solid #b6c6d9;
  border-radius: 10px;
  overflow: hidden;
}
.edit-bar {
  background: #e8effb;
  padding: 3px 9px;
}
.edit-bar label {
  margin-right: auto;
  font-weight: bold;
}
.edit-bar button {
  min-height: 28px;
  gap: 2px;
  color: #28547b;
}
.edit-bar button:hover,
.toggle:hover,
.open-file:hover {
  text-decoration: underline;
}
textarea {
  resize: none;
  flex: 1;
  border: none;
  border-radius: 0;
  padding: 8px 10px;
  font:
    14px/1.53 Consolas,
    monospace;
  tab-size: 2;
}
textarea:focus {
  box-shadow: inset 0 0 0 2px #76aae0;
}
.hint {
  display: grid;
  place-items: center;
  padding: 18px;
  min-height: 230px;
  background: #fff;
  border-radius: 10px;
}
small {
  display: block;
  font-size: 12px;
  color: #526379;
  margin-top: 8px;
}
.source small {
  padding: 5px 8px;
  border-top: 1px solid #d5deea;
  margin: 0;
}
.error {
  color: #a33442;
}
@container (max-width: 590px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    gap: 9px;
  }
  textarea {
    flex: none;
    height: 109px;
    font-size: 16px;
  }
  .toolbar {
    gap: 5px;
  }
  .toolbar .btn {
    padding: 5px 7px;
    gap: 4px;
  }
}
@container (max-width: 410px) {
  .toolbar {
    gap: 4px;
  }
  .toolbar .btn {
    padding-inline: 5px;
  }
  .toolbar .btn svg {
    display: none;
  }
}
@container (max-width: 285px) {
  .toolbar svg {
    display: none;
  }
}
</style>
