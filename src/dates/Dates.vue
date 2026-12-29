<script setup lang="ts">
import { computed, nextTick, ref, watchEffect } from 'vue'
import {
  CalendarHeart,
  Check,
  Download,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from 'lucide-vue-next'
import {
  details,
  entries,
  save,
  themes,
  today,
  validDate,
  warning,
  type Entry,
} from './state'
import { draw } from './ticket'

const draft = ref<Entry>()
const selected = ref('')
const error = ref('')
const deleting = ref('')
const ticket = ref<HTMLCanvasElement>()
const title = ref<HTMLInputElement>()
const page = ref<HTMLElement>()
const list = computed(() =>
  [...entries.value].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) || details(a).days - details(b).days,
  ),
)
const current = computed(
  () => list.value.find((e) => e.id === selected.value) ?? list.value[0],
)
watchEffect(() => {
  if (ticket.value) draw(ticket.value, today.value, current.value)
})
function show(id = '') {
  selected.value = id
  deleting.value = ''
  error.value = ''
  draft.value = undefined
  nextTick(() => page.value?.parentElement?.scrollTo(0, 0))
}
function edit(item?: Entry) {
  deleting.value = ''
  error.value = ''
  draft.value = item
    ? { ...item }
    : {
        id: '',
        title: '',
        date: today.value,
        pinned: false,
        annual: false,
        color: 0,
      }
  nextTick(() => title.value?.focus())
}
function submit() {
  const item = draft.value!
  if (!item.title.trim()) {
    error.value = '给这一天取个名字吧。'
    return
  }
  if (!validDate(item.date)) {
    error.value = '请输入有效的年月日。'
    return
  }
  if (item.id && !entries.value.some((e) => e.id === item.id)) {
    error.value = '这个纪念日已在别处删除。请取消后重新添加。'
    return
  }
  const id = item.id || crypto.randomUUID?.() || Date.now().toString(36)
  save({ ...item, title: item.title.trim(), id })
  show(id)
}
function remove() {
  if (deleting.value !== current.value?.id) return
  save(current.value, true)
  show()
}
function download() {
  try {
    const a = document.createElement('a')
    a.download = '纪念卡-' + current.value.date + '.png'
    a.href = ticket.value!.toDataURL('image/png')
    a.click()
    error.value = ''
  } catch {
    error.value = '纪念卡没有保存成功，请再试一次。'
  }
}
</script>
<template>
  <div ref="page" class="dates-app">
    <header>
      <CalendarHeart :size="24" />
      <b>{{
        draft ? (draft.id ? '编辑纪念日' : '添加纪念日') : '我的纪念日'
      }}</b>
      <button v-if="!draft && current" class="btn primary add" @click="edit()">
        <Plus :size="16" />添加
      </button>
    </header>
    <p v-if="warning" class="warning" role="status">{{ warning }}</p>
    <form v-if="draft" novalidate @submit.prevent="submit">
      <label
        >名称
        <input
          ref="title"
          v-model="draft.title"
          name="title"
          maxlength="32"
          autocomplete="off"
          placeholder="如，第一次见面的日子"
        />
      </label>
      <label
        >日期
        <input
          v-model="draft.date"
          name="date"
          type="date"
          min="0001-01-01"
          max="9999-12-31"
          required
        />
      </label>
      <div class="colors" role="group" aria-label="卡片颜色">
        <button
          v-for="(theme, i) of themes"
          :key="theme.name"
          type="button"
          :aria-label="theme.name"
          :title="theme.name"
          :style="{ background: theme.accent }"
          :aria-pressed="draft.color === i"
          @click="draft.color = i"
        >
          <Check v-if="draft.color === i" :size="18" />
        </button>
      </div>
      <label class="opt"
        ><input
          v-model="draft.annual"
          name="annual"
          type="checkbox"
        />每年重复</label
      >
      <small>2 月 29 日在平年按 2 月 28 日计算。</small>
      <label class="opt"
        ><input
          v-model="draft.pinned"
          name="pinned"
          type="checkbox"
        />置顶到桌面时钟</label
      >
      <small>一次只置顶一个，桌面会显示名称和天数。</small>
      <p v-if="error" class="warning" role="alert">{{ error }}</p>
      <footer>
        <button class="btn" type="button" @click="show(selected)">取消</button>
        <button class="btn primary" type="submit">保存</button>
      </footer>
    </form>
    <template v-else>
      <div v-if="!current" class="empty">
        <canvas ref="ticket" aria-hidden="true"></canvas>
        <b>想记住哪一天？</b>
        <span>从一次相遇，到期待已久的旅行。</span>
        <button class="btn primary add" @click="edit()">
          <Plus :size="17" />添加第一个纪念日
        </button>
      </div>
      <template v-else>
        <canvas
          ref="ticket"
          class="ticket"
          role="img"
          :aria-label="current.title + '，' + details(current).label"
        ></canvas>
        <div v-if="deleting === current.id" class="ask" role="alert">
          <b>确定删除这张纪念卡？</b>
          <button class="btn" @click="deleting = ''">取消</button>
          <button class="btn remove" @click="remove">确认删除</button>
        </div>
        <div v-else class="actions">
          <button
            class="pin"
            :aria-pressed="current.pinned"
            @click="save({ ...current, pinned: !current.pinned })"
          >
            <Pin
              :size="16"
              :fill="current.pinned ? 'currentColor' : 'none'"
            />{{ current.pinned ? '取消置顶' : '置顶' }}
          </button>
          <button class="edit" @click="edit(current)">
            <Pencil :size="16" />编辑
          </button>
          <button class="delete" @click="deleting = current.id">
            <Trash2 :size="16" />删除
          </button>
          <button class="btn export" @click="download">
            <Download :size="16" />导出 PNG
          </button>
        </div>
        <p v-if="error" class="warning" role="alert">{{ error }}</p>
        <div class="dates-list">
          <button
            v-for="item of list"
            :key="item.id"
            :aria-pressed="current.id === item.id"
            :style="{ '--mark': themes[item.color].accent }"
            @click="show(item.id)"
          >
            <Pin v-if="item.pinned" :size="14" fill="currentColor" />
            <strong>{{ item.title }}</strong>
            <small>{{ item.annual ? '每年 · ' : '' }}{{ item.date }}</small>
            <b>{{ details(item).label }}</b>
          </button>
        </div>
      </template>
      <small class="note">按本地日历计算 · 仅在此浏览器保存</small>
    </template>
  </div>
</template>
<style scoped>
.dates-app {
  container-type: inline-size;
  min-height: 100%;
  padding: clamp(12px, 3.8cqw, 26px);
  color: #513b40;
  background-color: #fff8e9;
  background-image:
    linear-gradient(#ddba731b 1px, transparent 1px),
    linear-gradient(90deg, #ddba731b 1px, transparent 1px);
  background-size: 18px 18px;
}
header,
.actions,
.ask,
footer,
.colors,
.opt {
  display: flex;
  align-items: center;
  gap: 12px;
}
header {
  font-size: 20px;
  margin-bottom: 16px;
  gap: 8px;
}
header > svg {
  color: #b24a43;
}
header button {
  margin-left: auto;
  font-size: 14px;
}
.btn {
  min-height: 36px;
  font-size: 14px;
  padding: 5px 12px;
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 35px 0;
  gap: 10px;
}
.empty canvas {
  width: min(310px, 100%);
  margin-bottom: 6px;
}
.empty b {
  font-size: 23px;
}
.empty span {
  font-size: 14px;
  color: #84655b;
}
.empty .add {
  margin-top: 14px;
  padding: 10px 24px;
}
.ticket {
  display: block;
  width: min(100%, 592px);
  margin: auto;
}
.actions,
.ask {
  justify-content: center;
  flex-wrap: wrap;
  margin: 10px 0 16px;
  gap: 6px 21px;
}
.actions button {
  min-height: 36px;
  gap: 4px;
  font-size: 14px;
}
.actions .pin[aria-pressed='true'],
.delete {
  color: #a5363a;
}
.ask .remove {
  background: #fbb1a5;
}
.actions button:not(.btn):hover {
  text-decoration: underline;
}
.dates-list {
  display: grid;
  gap: 8px;
}
.dates-list button {
  width: 100%;
  min-width: 0;
  background: #fffdf9;
  border: 1px solid #dbc3a8;
  border-left: 7px solid var(--mark);
  border-radius: 9px;
  padding: 11px 15px;
  gap: 10px;
  text-align: left;
}
.dates-list button:hover,
.dates-list button[aria-pressed='true'] {
  border-color: #765140;
  border-left-color: var(--mark);
  box-shadow: 0 2px #c5aa87;
}
.dates-list strong {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dates-list b {
  font-size: 14px;
  min-width: 94px;
  text-align: right;
}
.dates-list small,
.note,
form small {
  font-size: 13px;
  color: #78625a;
}
.note {
  display: block;
  text-align: center;
  margin-top: 18px;
}
.warning {
  background: #ffe5d9;
  color: #9e342b;
  padding: 8px;
  border-radius: 8px;
  margin: 9px 0;
  font-size: 14px;
}
form {
  max-width: 480px;
  margin: auto;
  padding: clamp(12px, 4cqw, 26px);
  background: #fffef9;
  border: 1.5px solid #cca687;
  border-radius: 14px;
  box-shadow: 0 4px #e6ccae;
}
label {
  display: block;
  font-weight: bold;
  margin-bottom: 12px;
}
label input {
  display: block;
  margin-top: 5px;
  max-width: 100%;
  min-width: 0;
  font-weight: 400;
  font-size: 16px;
  color: #49323a;
}
.colors {
  margin: 17px 0;
  gap: 10px;
}
.colors button {
  width: 34px;
  height: 34px;
  border: 2px solid #8e665c55;
  border-radius: 50%;
}
.colors button[aria-pressed='true'] {
  border-color: #543c35;
  box-shadow: 0 2px #543c35;
}
.opt {
  gap: 8px;
  margin: 12px 0 2px;
  cursor: pointer;
}
.opt input {
  accent-color: #ba5245;
  width: 18px;
  height: 18px;
  margin: 0;
}
footer {
  justify-content: flex-end;
  margin-top: 20px;
}
footer button {
  min-width: 82px;
}
@container (max-width:460px) {
  header {
    font-size: 17px;
  }
  .actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  .actions button {
    border: 1px solid #ceb592;
    border-radius: 7px;
    background: #fffef8;
  }
  .actions .export {
    background: #ffde89;
    border-color: #5a4141;
    box-shadow: none;
  }
  .dates-list button {
    flex-wrap: wrap;
    padding: 9px;
    gap: 2px 6px;
  }
  .dates-list small {
    order: 1;
    width: 100%;
  }
  .dates-list b {
    min-width: 0;
  }
  .ask b {
    text-align: center;
    flex-basis: 100%;
  }
  .colors {
    justify-content: space-between;
    gap: 4px;
  }
}
</style>
