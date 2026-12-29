<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  Check,
  Star,
  Pencil,
  Trash2,
  Plus,
  Timer,
  Undo2,
  X,
} from 'lucide-vue-next'
import { openApp } from '../system'
import { timer, taskName } from '../focus/timer'
import {
  change,
  tasks,
  type Task,
  today,
  todayCount,
  forToday,
  validDate,
  warning,
} from './store'

const props = defineProps<{ active: boolean }>()
const views = ['今天', '全部', '重点', '已完成'] as const
const view = ref<(typeof views)[number]>('今天')
const overdue = computed(() =>
  tasks.value.filter((t) => !t.done && t.date < today.value),
)
const finished = computed(() => forToday.value.length - todayCount.value)
const percent = computed(
  () => (finished.value / (forToday.value.length || 1)) * 100,
)
const entries = computed(() => ({
  今天: forToday.value,
  全部: tasks.value,
  重点: tasks.value.filter((t) => t.star && !t.done),
  已完成: tasks.value.filter((t) => t.done),
}))
const shown = computed(() =>
  [...entries.value[view.value]].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      Number(b.star) - Number(a.star) ||
      (a.done ? -1 : 1) * a.date.localeCompare(b.date),
  ),
)
const empty = {
  今天: '今天还空着，写下一件想做的小事吧。',
  全部: '从第一件小事开始吧。',
  重点: '点亮星星，重要的事就会出现在这里。',
  已完成: '勾掉一件小事，就会在这里留下记录。',
}
function blank() {
  return { title: '', date: today.value, star: false }
}
const draft = ref(blank())
const editing = ref<Task>()
const input = ref<HTMLInputElement>()
const removed = ref<Task[]>([])
const saving = ref(false)
const busy = computed(
  () => timer.status === 'running' || timer.status === 'paused',
)
let pending = blank()
watch(today, (_, prev) => {
  if (!editing.value && !draft.value.title && draft.value.date === prev)
    draft.value.date = today.value
})
function edit(t: Task) {
  if (!editing.value) pending = draft.value
  editing.value = t
  draft.value = { title: t.title, date: t.date, star: t.star }
  input.value?.focus()
  input.value?.select()
}
function cancel() {
  if (!editing.value) return
  editing.value = undefined
  draft.value = pending
}
function reveal(t: Task) {
  if (!entries.value[view.value].some((item) => item.id === t.id))
    view.value = t.date === today.value ? '今天' : '全部'
}
async function submit() {
  const title = draft.value.title.trim()
  if (!title || !validDate(draft.value.date) || saving.value) return
  saving.value = true
  const before = editing.value
  const item: Task = {
    ...(before ?? {
      id: crypto.randomUUID?.() ?? Date.now() + '-' + Math.random(),
      done: false,
    }),
    ...draft.value,
    title,
  }
  const ok = await change(before ?? null, item)
  saving.value = false
  if (!ok) return
  reveal(item)
  if (before) cancel()
  else {
    draft.value = blank()
    await nextTick()
    if (props.active) input.value?.focus()
  }
}
async function remove(t: Task) {
  if (await change(t, null)) {
    removed.value.push(t)
    if (editing.value?.id === t.id) cancel()
  }
}
async function undo() {
  const t = removed.value.at(-1)
  if (t && (await change(null, t))) {
    removed.value.pop()
    reveal(t)
  }
}
function focus(t: Task) {
  if (busy.value) return
  taskName(t.title)
  openApp('focus')
}
</script>
<template>
  <div class="tasks-app">
    <div class="paper">
      <header>
        <div>
          <div class="kicker">
            {{ Number(today.slice(5, 7)) }} 月 {{ Number(today.slice(8)) }} 日 ·
            今日进度
          </div>
          <h2>
            {{
              !forToday.length
                ? '今天想做点什么？'
                : todayCount
                  ? '还有 ' + todayCount + ' 件小事'
                  : '今天的事都做好啦！'
            }}
          </h2>
          <div class="meter">
            <div class="rail">
              <div :style="{ width: percent + '%' }"></div>
            </div>
            <b>{{ finished }} / {{ forToday.length }}</b>
          </div>
        </div>
        <svg
          viewBox="0 0 56 40"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <path fill="#f3cf86" d="M3 36h48v2H3z" />
          <path
            fill="#507262"
            d="M13 18h2v12h-2zM7 21h4v2h2v4H9v-2H7zm14-3v5h-2v2h-4v-4h2v-3z"
          />
          <path fill="#e4795f" d="M11 7h6v4h4v6h-4v4h-6v-4H7v-6h4z" />
          <path fill="#ffe397" d="M12 12h4v4h-4z" />
          <path fill="#574537" d="M6 27h16v5h-2v5H8v-5H6z" />
          <path fill="#dd9262" d="M8 28h12v2H8zm2 3h8v4h-8z" />
          <path
            fill="#573e3a"
            d="M24 13h4v2h3v2h8v-2h3v-2h4v7h2v10h-2v3h-3v2H28v-2h-4v-3h-2V20h2z"
          />
          <path
            fill="#f7ad59"
            d="M26 16h2v2h3v1h8v-1h3v-2h2v5h2v8h-2v3h-3v1H28v-2h-2v-2h-2v-8h2z"
          />
          <path fill="#fff5dd" d="M26 26h6v-2h6v2h6v5h-3v2H29v-2h-3z" />
          <path fill="#c26b48" d="M32 19h2v3h-2zm4 0h2v3h-2z" />
          <path
            fill="#573e3a"
            :d="
              percent === 100
                ? 'M27 25h1v-1h2v1h1v1h-4zm12 0h1v-1h2v1h1v1h-4z'
                : 'M28 24h2v3h-2zm12 0h2v3h-2z'
            "
          />
          <path
            fill="#573e3a"
            d="M34 27h2v2h-2zm-2 2h2v1h-2zm4 0h2v1h-2zM24 32h7v5h-7zm15 0h7v5h-7z"
          />
          <path fill="#fff5dd" d="M25 33h5v3h-5zm15 0h5v3h-5z" />
          <path fill="#ee8871" d="M47 6h3v2h2V6h3v5h-2v2h-4v-2h-2z" />
        </svg>
      </header>
      <form @submit.prevent="submit" @keydown.esc="cancel" :class="{ editing }">
        <input
          ref="input"
          type="text"
          aria-label="任务内容"
          maxlength="40"
          v-model="draft.title"
          :placeholder="editing ? '修改任务' : '写下要做的事…'"
          required
        />
        <input
          type="date"
          aria-label="任务日期"
          min="0001-01-01"
          max="9999-12-31"
          required
          v-model="draft.date"
        />
        <button
          type="button"
          class="star"
          :aria-pressed="draft.star"
          aria-label="标为重点"
          title="标为重点"
          @click="draft.star = !draft.star"
        >
          <Star />
        </button>
        <button type="submit" :disabled="!draft.title.trim() || saving">
          <component :is="editing ? Check : Plus" />{{
            editing ? '保存' : '添加'
          }}
        </button>
        <button
          v-if="editing"
          type="button"
          aria-label="取消编辑"
          title="取消编辑"
          @click="cancel"
        >
          <X />
        </button>
      </form>
      <nav aria-label="筛选任务">
        <button
          v-for="name in views"
          :key="name"
          :aria-pressed="view === name"
          @click="view = name"
        >
          {{ name }} <span>{{ entries[name].length }}</span>
        </button>
      </nav>
      <div v-if="warning" class="notice" role="alert">{{ warning }}</div>
      <button
        v-if="view === '今天' && overdue.length"
        class="notice"
        @click="view = '全部'"
      >
        另有 {{ overdue.length }} 件已过期，去全部查看 →
      </button>
      <button
        v-if="busy && shown.some((t) => !t.done)"
        class="notice"
        @click="openApp('focus')"
      >
        专注小屋有计时尚未结束，回小屋 →
      </button>
      <div v-if="!shown.length" class="empty">{{ empty[view] }}</div>
      <div
        v-for="t in shown"
        :key="t.id"
        class="item"
        :class="{ done: t.done, selected: editing?.id === t.id }"
      >
        <button
          class="check"
          :aria-label="(t.done ? '恢复未完成：' : '完成：') + t.title"
          :aria-pressed="t.done"
          @click="change(t, { ...t, done: !t.done })"
        >
          <span><Check v-if="t.done" /></span>
        </button>
        <div class="info">
          <b>{{ t.title }}</b>
          <time :datetime="t.date" :class="{ late: !t.done && t.date < today }"
            >{{ t.date === today ? '今天' : t.date
            }}{{ !t.done && t.date < today ? ' · 已过期' : '' }}</time
          >
        </div>
        <div class="tools">
          <button
            v-if="!t.done"
            class="focus"
            :disabled="busy"
            title="带去专注小屋"
            @click="focus(t)"
          >
            <Timer />专注
          </button>
          <button
            class="star"
            :aria-pressed="t.star"
            :aria-label="t.star ? '取消重点' : '标为重点'"
            :title="t.star ? '取消重点' : '标为重点'"
            @click="change(t, { ...t, star: !t.star })"
          >
            <Star />
          </button>
          <button @click="edit(t)" title="编辑" aria-label="编辑">
            <Pencil />
          </button>
          <button
            @click="remove(t)"
            class="delete"
            title="删除"
            aria-label="删除"
          >
            <Trash2 />
          </button>
        </div>
      </div>
      <div v-if="removed.length" class="undo" role="status">
        <span>已删除「{{ removed.at(-1)?.title }}」</span>
        <button @click="undo"><Undo2 />撤销</button>
        <button aria-label="关闭撤销提示" @click="removed = []"><X /></button>
      </div>
      <footer>清单只保存在当前浏览器</footer>
    </div>
  </div>
</template>
<style scoped>
.tasks-app {
  container-type: inline-size;
  min-height: 100%;
  background: #fffaf0;
  color: #493634;
  font-size: 14px;
}
.paper {
  max-width: 860px;
  margin: auto;
  padding: clamp(10px, 3cqw, 22px);
}
header,
.meter,
form,
nav,
.item,
.tools,
.undo {
  display: flex;
  align-items: center;
}
header {
  gap: 20px;
  padding: 12px 20px;
  border: 1.5px solid #e6bc7b;
  border-radius: 14px;
  background: #ffedbb;
  justify-content: space-between;
}
header > div {
  flex: 1;
}
.kicker,
time,
footer {
  font-size: 12px;
  color: #7a5744;
}
h2 {
  margin: 3px 0 7px;
  font-size: 21px;
}
header svg {
  width: clamp(75px, 22cqw, 136px);
}
.meter {
  gap: 10px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.rail {
  max-width: 280px;
  flex: 1;
  height: 12px;
  background: white;
  border: 1.5px solid;
  border-radius: 5px;
  overflow: hidden;
}
.rail div {
  height: 100%;
  background: #76c49b;
}
form {
  margin: 16px 0 12px;
  gap: 6px;
  border: 1.5px solid #997559;
  background: white;
  border-radius: 11px;
  padding: 6px;
  box-shadow: 0 3px #ebd7b6;
}
input {
  min-width: 0;
  border: 1px solid transparent;
  color: inherit;
  padding: 6px;
  height: 38px;
}
input[type='text'] {
  flex: 1;
  font-size: 16px;
}
input[type='date'] {
  width: 142px;
  background: #fff6e2;
}
button {
  min-width: 36px;
  min-height: 36px;
  border-radius: 8px;
  gap: 4px;
}
button svg {
  width: 18px;
  height: 18px;
}
button:hover:enabled {
  background: #f9ecd4;
}
input:focus {
  border-color: #4d8b73;
  box-shadow: 0 0 0 2px #cce3d6;
}
button[type='submit'] {
  min-width: 77px;
  font-weight: bold;
  border: 1.5px solid #3c493c;
  background: #b3e4be;
  box-shadow: 0 2px #3c493c;
  margin-bottom: 2px;
}
button[type='submit']:hover:enabled {
  background: #94dbb6;
}
.star[aria-pressed='true'] svg {
  color: #925214;
  fill: #ffcd50;
}
nav {
  gap: 6px;
  margin: 16px 0 8px;
}
nav button {
  min-width: 0;
  padding: 0 12px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}
nav span {
  font-size: 12px;
  opacity: 0.8;
}
nav [aria-pressed='true'],
nav [aria-pressed='true']:hover:enabled {
  background: #524242;
  color: white;
}
.notice {
  font-size: 13px;
  color: #9e3b2b;
  padding: 5px 8px;
}
.empty {
  margin-top: 12px;
  padding: 42px 14px;
  border-radius: 13px;
  border: 1.5px dashed #d0ab84;
  color: #785747;
  background: repeating-linear-gradient(#fffdf9 0 25px, #f9efdf 25px 26px);
  text-align: center;
}
.item {
  gap: 5px;
  padding: 10px 0;
  border-bottom: 1px solid #e7d5bc;
}
.selected,
.editing {
  background: #fff0c8;
}
.info {
  flex: 1;
  min-width: 0;
}
.info b {
  overflow-wrap: anywhere;
  display: block;
  font-size: 15px;
}
.late,
.delete:hover:enabled {
  color: #a04034;
}
.done .info b {
  text-decoration: line-through;
  color: #856e62;
}
.check span {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1.5px solid #7d614f;
  border-radius: 6px;
  background: white;
}
.done .check span {
  background: #b3e4be;
  color: #224e40;
  border-color: #416756;
}
.tools {
  gap: 3px;
  color: #735548;
}
.focus {
  background: #e2f1e4;
  color: #305e50;
  padding: 0 10px;
  font-size: 13px;
}
.undo {
  position: sticky;
  bottom: 8px;
  background: #504040;
  color: white;
  border-radius: 10px;
  padding: 5px 8px 5px 14px;
  margin-top: 8px;
  gap: 6px;
}
.undo span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.undo button {
  color: #ffdc94;
  padding: 0 5px;
}
.undo button:hover {
  background: #6e5454;
}
footer {
  text-align: center;
  margin: 20px auto 0;
}
@container (max-width:570px) {
  form,
  .item {
    flex-wrap: wrap;
  }
  input[type='text'] {
    flex: 0 0 100%;
  }
  input[type='date'] {
    flex: 1;
  }
  .tools {
    flex-basis: 100%;
    justify-content: flex-end;
    gap: 8px;
  }
  .tools button {
    min-width: 40px;
    height: 39px;
  }
}
@container (max-width:405px) {
  header {
    padding: 10px;
    gap: 4px;
  }
  h2 {
    font-size: 17px;
  }
  nav {
    gap: 2px;
    justify-content: space-between;
  }
  nav button {
    font-size: 13px;
    padding: 0 5px;
  }
  nav span {
    display: none;
  }
  form {
    gap: 4px;
  }
  button[type='submit'] {
    min-width: 64px;
  }
  input[type='date'] {
    font-size: 13px;
    padding: 2px;
  }
  .editing {
    display: grid;
    grid-template-columns: 1fr 36px 64px 36px;
  }
  .editing input[type='text'] {
    grid-column: 1/4;
  }
  .editing input[type='date'] {
    grid-column: 1/3;
    grid-row: 2;
    width: 100%;
  }
  .editing .star {
    grid-column: 4;
    grid-row: 1;
  }
}
</style>
