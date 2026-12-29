<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { diff, type Row } from './lines'
const left = ref(''),
  right = ref(''),
  error = ref('')
const output = shallowRef<Row[]>()
const added = computed(
  () => output.value?.filter((row) => row.mark === '+').length || 0,
)
const removed = computed(
  () => output.value?.filter((row) => row.mark === '-').length || 0,
)
const changes = ref(true)
const page = ref(0),
  limit = 60
const rows = computed(() =>
  changes.value
    ? output.value?.filter((row) => row.mark !== ' ')
    : output.value,
)
const count = computed(() => Math.ceil((rows.value?.length || 0) / limit))
const visible = computed(() =>
  rows.value?.slice(page.value * limit, (page.value + 1) * limit),
)
watch(
  [left, right],
  () => {
    error.value = ''
    output.value = undefined
  },
  { flush: 'sync' },
)
watch(changes, () => (page.value = 0))
function run() {
  error.value = ''
  page.value = 0
  try {
    output.value = diff(left.value, right.value)
  } catch (e) {
    error.value = (e as Error).message
  }
}
function example() {
  left.value = '周末的计划\n去湖边钓鱼\n带两瓶水'
  right.value = '周末的计划\n去山顶看日出\n带两瓶水\n记得带相机'
  run()
}
</script>
<template>
  <div class="compare">
    <div class="inputs">
      <label
        >原文<textarea
          v-model="left"
          rows="5"
          spellcheck="false"
          placeholder="粘贴原来的文本"
        />
      </label>
      <label
        >新文<textarea
          v-model="right"
          rows="5"
          spellcheck="false"
          placeholder="粘贴修改后的文本"
        />
      </label>
    </div>
    <div class="row">
      <button class="btn primary" @click="run">对比差异</button>
      <button class="btn" @click="example">试试示例</button>
      <label class="filter"
        ><input type="checkbox" v-model="changes" />只看变化</label
      >
    </div>
    <b v-if="error" role="alert">{{ error }}</b>
    <template v-else-if="output">
      <div class="summary" role="status">
        <template v-if="added || removed"
          ><b>新增 {{ added }} 行</b
          ><strong>删除 {{ removed }} 行</strong></template
        >
        <b v-else>两段文本逐行一致</b>
        <small v-if="rows?.length">行号依次为原文、新文</small>
      </div>
      <nav v-if="count > 1">
        <button :disabled="page === 0" @click="page--">上一页</button>
        {{ page + 1 }} / {{ count }}
        <button :disabled="page + 1 === count" @click="page++">下一页</button>
      </nav>
      <div class="patch" :key="page" v-if="visible?.length">
        <div
          v-for="(row, i) in visible"
          :key="i"
          :class="{ add: row.mark === '+', del: row.mark === '-' }"
        >
          <span>{{ row.old || '' }}</span><span>{{ row.next || '' }}</span
          ><b>{{ row.mark }}</b>
          <code>{{ row.text }}</code>
        </div>
      </div>
    </template>
    <small v-else
      >按行精确对比，区分大小写和空格。每段最多 2 万行或 100 万字符。</small
    >
  </div>
</template>
<style scoped>
.inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  font-weight: bold;
}
textarea {
  display: block;
  font:
    14px/1.5 Consolas,
    monospace;
  resize: vertical;
  margin-top: 5px;
}
.filter,
nav,
.summary {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 14px;
}
.filter,
.summary small {
  margin-left: auto;
}
input {
  width: 16px;
  height: 16px;
}
.summary b {
  color: #166747;
}
.summary strong,
[role='alert'] {
  color: #a23049;
}
nav {
  justify-content: center;
}
nav button {
  font-weight: bold;
  min-height: 36px;
  color: #235983;
}
.patch {
  margin-top: 8px;
  max-height: 300px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid #bec8db;
  border-radius: 8px;
  background: white;
}
.patch > div {
  display: grid;
  grid-template-columns: 5ch 5ch 2ch 1fr;
  gap: 5px;
  padding: 4px 6px;
  font:
    13px/1.5 Consolas,
    monospace;
}
.patch span {
  text-align: right;
  opacity: 0.72;
}
.patch span,
.patch b {
  user-select: none;
}
.add {
  background: #d7f6e5;
  color: #155634;
}
.del {
  background: #ffdfdf;
  color: #8f2f47;
}
code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  tab-size: 2;
}
@container (max-width:500px) {
  .inputs {
    grid-template-columns: 1fr;
  }
  textarea {
    height: 94px;
  }
  .filter,
  .summary small {
    margin-left: 0;
  }
  .row {
    gap: 7px;
  }
  .btn {
    font-size: 13px;
    padding: 7px;
  }
}
</style>
