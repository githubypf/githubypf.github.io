<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { Download, Undo2 } from 'lucide-vue-next'
import Chart from './Chart.vue'
import { diagram } from './diagram'
import { download } from '../mind/download'

const examples = {
  flow: `A(准备出门) -> B{下雨吗？}
B ->|是| C[带把伞]
B ->|否| D[戴上帽子]
C -> E(去逛市集)
D -> E`,
  sequence: `顾客 -> 小店: 点一杯拿铁
小店 -> 咖啡师: 确认订单
咖啡师 --> 小店: 制作完成
小店 --> 顾客: 请来取咖啡`,
}
type Kind = keyof typeof examples
const names = { flow: '流程图', sequence: '时序图' }
const kind = ref<Kind>('flow')
const drafts = reactive({ ...examples })
const previous = reactive({ flow: '', sequence: '' })
const source = computed({
  get: () => drafts[kind.value],
  set: (value: string) => {
    drafts[kind.value] = value
  },
})
const chart = ref<InstanceType<typeof Chart>>()
const wide = ref(false)
const output = computed(() => {
  try {
    return { data: diagram(source.value, kind.value), error: '' }
  } catch (error) {
    return { error: (error as Error).message }
  }
})
const saving = ref(false)
const status = ref('')
watch([source, kind], () => {
  status.value = ''
})
function replace(text: string) {
  previous[kind.value] = source.value
  source.value = text
}
async function save(format: 'png' | 'svg') {
  const image = chart.value?.svg
  if (!image || saving.value) return
  saving.value = true
  status.value = ''
  try {
    await download(image, format, names[kind.value])
  } catch {
    status.value = '暂时无法导出，请尝试 SVG 格式。'
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div class="flow-tool">
    <div class="toolbar">
      <div class="modes" role="group" aria-label="图表类型">
        <button
          v-for="(name, id) of names"
          :key="id"
          :aria-pressed="kind === id"
          @click="kind = id"
        >
          {{ name }}
        </button>
      </div>
      <span></span>
      <button
        v-for="format in ['png', 'svg'] as const"
        :key="format"
        class="btn"
        :class="{ primary: format === 'png' }"
        :disabled="!output.data || saving"
        @click="save(format)"
      >
        <Download :size="15" />{{ format.toUpperCase() }}
      </button>
    </div>
    <div class="workspace" :class="{ wide: wide && output.data }">
      <section v-show="!wide || !output.data" class="input">
        <div class="actions">
          <label for="flow-input">文本</label>
          <button v-if="previous[kind]" @click="replace(previous[kind])">
            <Undo2 :size="14" />恢复
          </button>
          <button
            @click="replace(examples[kind])"
            :disabled="source === examples[kind]"
          >
            示例
          </button>
          <button @click="replace('')" :disabled="!source">清空</button>
        </div>
        <textarea
          id="flow-input"
          v-model="source"
          :placeholder="examples[kind]"
          spellcheck="false"
        ></textarea>
        <div class="syntax" v-if="kind === 'flow'">
          <b>每行一条路径</b>
          <code>A(开始) -> B{通过？}</code>
          <code>B ->|是| C[下一步]</code>
          <small
            >字母是节点代号，重复使用就会连接到同一节点。也可以直接写「出发 ->
            到达」。</small
          >
        </div>
        <div class="syntax" v-else>
          <b>每行一条消息</b>
          <code>甲 -> 乙: 请求</code>
          <code>乙 --> 甲: 回复</code>
          <small>参与者按出现顺序排列。实线表示发送，虚线表示回复。</small>
        </div>
      </section>
      <Chart
        v-if="output.data"
        ref="chart"
        :data="output.data"
        :wide="wide"
        @toggle="wide = !wide"
      />
      <div v-else class="hint" role="status">
        <strong>{{ output.error ? '检查输入' : '等待输入' }}</strong>
        {{ output.error || '写下第一行，或点「示例」试试。' }}
      </div>
    </div>
    <small role="status" :class="{ note: !status }">{{
      status || '仅在本机处理。切换图表会保留各自的文本。'
    }}</small>
  </div>
</template>
<style scoped>
.flow-tool {
  container-type: inline-size;
  color: #253950;
  font-size: 13px;
}
.toolbar,
.actions,
.modes {
  display: flex;
  align-items: center;
}
.toolbar {
  gap: 8px;
  margin-bottom: 12px;
}
.toolbar span {
  flex: 1;
}
.toolbar .btn {
  padding: 5px 9px;
}
.modes {
  background: #e2ebfb;
  border: 1px solid #b5c7e4;
  padding: 2px;
  border-radius: 10px;
}
.modes button {
  padding: 4px 12px;
  border-radius: 8px;
  font-weight: bold;
  white-space: nowrap;
}
.modes button[aria-pressed='true'] {
  background: #284975;
  color: white;
}
.workspace {
  display: grid;
  grid-template-columns: minmax(238px, 35%) minmax(0, 1fr);
  gap: 12px;
}
.workspace.wide {
  grid-template-columns: minmax(0, 1fr);
}
.input,
.hint {
  background: white;
  border: 1px solid #b6c6d9;
  border-radius: 10px;
  overflow: hidden;
}
.input {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.actions {
  padding: 4px 10px;
  gap: 10px;
  background: #e8effb;
}
.actions label {
  font-weight: bold;
  margin-right: auto;
}
.actions button {
  color: #31568e;
  min-height: 27px;
  gap: 3px;
}
.actions button:hover:not(:disabled) {
  text-decoration: underline;
}
textarea {
  flex: 1;
  padding: 10px;
  resize: none;
  font:
    14px/1.76 Consolas,
    monospace;
  border: 0;
  border-radius: 0;
}
textarea:focus {
  box-shadow: inset 0 0 0 2px #76aae0;
}
.syntax {
  padding: 10px 12px;
  border-top: 1px solid #d5deea;
  background: #f8fbff;
}
.syntax b {
  display: block;
  margin-bottom: 4px;
}
code {
  display: block;
  color: #31568e;
  line-height: 1.75;
  font-family: Consolas, monospace;
}
small {
  display: block;
  color: #56667d;
  font-size: 12px;
  margin-top: 8px;
}
.hint {
  padding: 18px;
  text-align: center;
  display: grid;
  align-content: center;
  min-height: 220px;
}
.hint strong {
  font-size: 16px;
  margin-bottom: 6px;
  color: #a05422;
}
@container (max-width: 610px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    gap: 9px;
  }
  textarea {
    flex: none;
    height: 135px;
    font-size: 16px;
    line-height: 1.44;
  }
  .syntax {
    padding: 4px 10px;
  }
  .syntax b,
  .syntax small {
    display: none;
  }
  code {
    display: inline-block;
    font-size: 12px;
    margin-right: 8px;
  }
  .toolbar {
    gap: 5px;
    margin-bottom: 8px;
  }
  .note {
    display: none;
  }
  .toolbar .btn {
    padding: 5px 7px;
    gap: 4px;
  }
  .modes button {
    padding: 5px 8px;
  }
}
@container (max-width:325px) {
  .toolbar .btn svg {
    display: none;
  }
  code {
    font-size: 11px;
    margin-right: 4px;
  }
}
</style>
