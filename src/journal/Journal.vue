<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  PencilLine,
  Trash2,
} from 'lucide-vue-next'
import Mood from './Mood.vue'
import Postcard from './Postcard.vue'

const props = defineProps<{ active: boolean }>()
const key = 'ypf-mood-v1'
const moods = [
  { label: '开心', color: '#ffe79f', prompt: '今天哪一刻，你忍不住笑了？' },
  { label: '轻松', color: '#d5f2b1', prompt: '记下今天最自在的一小会儿。' },
  { label: '平静', color: '#cceafa', prompt: '今天有没有注意到什么小事？' },
  { label: '犯困', color: '#ded2fc', prompt: '写完这句，就早点歇着吧。' },
  { label: '低落', color: '#cedaf5', prompt: '有些话，写给自己听就好。' },
  { label: '烦躁', color: '#ffd4cf', prompt: '有件事想吐槽一下吗？' },
]
const weekdays = '一二三四五六日'
type Entry = { mood: number; text: string }
type Journal = Record<string, Entry>
const pages = ref<Journal>({})
const warning = ref('')
const removing = ref(false)
const pad = (n: number) => String(n).padStart(2, '0')
function dateKey(d: Date) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
const today = ref(dateKey(new Date()))
const selected = ref(today.value)
const month = computed(() => selected.value.slice(0, 7))
const year = computed(() => Number(month.value.slice(0, 4)))
const monthNumber = computed(() => Number(month.value.slice(5)))
const day = computed(() => Number(selected.value.slice(8)))
const entry = computed(
  () => pages.value[selected.value] ?? { mood: -1, text: '' },
)
const note = computed({
  get: () => entry.value.text,
  set: (text: string) => update({ ...entry.value, text }),
})
const firstDay = computed(
  () => (new Date(year.value, monthNumber.value - 1, 1).getDay() + 6) % 7,
)
const cells = computed(() =>
  Array.from(
    { length: new Date(year.value, monthNumber.value, 0).getDate() },
    (_, i) => {
      const date = month.value + '-' + pad(i + 1)
      return { date, day: i + 1, saved: pages.value[date] }
    },
  ),
)
const count = computed(() => cells.value.filter((c) => c.saved).length)
const currentMonth = computed(() => month.value === today.value.slice(0, 7))
const caption = computed(
  () =>
    monthNumber.value +
    ' 月 ' +
    day.value +
    ' 日 · 周' +
    weekdays[(firstDay.value + day.value - 1) % 7],
)
function jump(date: string) {
  if (date > today.value) return
  selected.value = date
  removing.value = false
}
function turn(offset: number) {
  const first = new Date(year.value, monthNumber.value - 1 + offset, 1)
  const prefix = dateKey(first).slice(0, 7)
  const mostRecent = Object.keys(pages.value)
    .filter((k) => k.startsWith(prefix) && k <= today.value)
    .sort()
    .pop()
  jump(
    prefix === today.value.slice(0, 7)
      ? today.value
      : (mostRecent ?? dateKey(first)),
  )
}
function read(): Journal {
  const parsed = JSON.parse(localStorage.getItem(key) ?? '{}')
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    throw new Error()
  return Object.fromEntries(
    Object.entries<Entry>(parsed).filter(
      ([date, item]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        typeof item?.text === 'string' &&
        Number.isInteger(item.mood) &&
        item.mood >= -1 &&
        item.mood < moods.length,
    ),
  )
}
function restore() {
  if (warning.value) return
  try {
    pages.value = read()
  } catch {
    warning.value = '读不到本机记录，修改只能保留到关闭窗口。'
  }
}
function update(value: Entry | null) {
  removing.value = false
  if (selected.value > dateKey(new Date())) return
  restore()
  if (value && (value.mood >= 0 || value.text))
    pages.value[selected.value] = value
  else delete pages.value[selected.value]
  if (warning.value) return
  try {
    if (Object.keys(pages.value).length)
      localStorage.setItem(key, JSON.stringify(pages.value))
    else localStorage.removeItem(key)
  } catch {
    warning.value = '未能保存到本机，关闭窗口后会丢失修改。'
  }
}
function sync(e: StorageEvent) {
  if (e.key === key || !e.key) restore()
}
function refresh() {
  if (!props.active) return
  today.value = dateKey(new Date())
  if (selected.value > today.value) jump(today.value)
}
let timer: number
watch(() => props.active, refresh)
onMounted(() => {
  restore()
  timer = window.setInterval(refresh, 30000)
  window.addEventListener('storage', sync)
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('storage', sync)
})
</script>
<template>
  <div class="journal">
    <div class="privacy">
      <LockKeyhole :size="16" />仅保存在当前浏览器，不公开
    </div>
    <div v-if="warning" class="warning" role="alert">{{ warning }}</div>
    <div class="spread">
      <section class="calendar">
        <div class="months">
          <button
            aria-label="上个月"
            title="上个月"
            :disabled="month === '1000-01'"
            @click="turn(-1)"
          >
            <ChevronLeft :size="20" />
          </button>
          <b>{{ year }} 年 {{ monthNumber }} 月</b>
          <button
            aria-label="下个月"
            title="下个月"
            :disabled="currentMonth"
            @click="turn(1)"
          >
            <ChevronRight :size="20" />
          </button>
          <button class="today" @click="jump(today)">今天</button>
        </div>
        <div class="dates">
          <strong v-for="letter in weekdays" :key="letter">{{ letter }}</strong>
          <button
            v-for="cell in cells"
            :key="cell.date"
            :style="{
              gridColumnStart: cell.day === 1 ? firstDay + 1 : undefined,
              '--paper': moods[cell.saved?.mood]?.color,
            }"
            :aria-label="
              cell.date +
              ' ' +
              (cell.saved
                ? (moods[cell.saved.mood]?.label ?? '已写日记')
                : '未记录')
            "
            :aria-current="cell.date === today ? 'date' : undefined"
            :aria-pressed="cell.date === selected"
            :disabled="cell.date > today"
            @click="jump(cell.date)"
          >
            <span>{{ cell.day }}</span>
            <Mood v-if="cell.saved?.mood >= 0" :index="cell.saved.mood" />
            <PencilLine v-else-if="cell.saved" :size="16" />
          </button>
        </div>
        <div class="summary">
          <b>本月记了 {{ count }} 天</b>
          <span>点过去的日期也能补记</span>
        </div>
      </section>
      <section class="editor">
        <Postcard class="view" :index="entry.mood" />
        <div class="sheet">
          <h3>
            {{ caption }}
            <small>{{
              selected === today ? '今天' : pages[selected] ? '回看' : '补记'
            }}</small>
          </h3>
          <div class="stickers" role="group" aria-label="心情贴纸">
            <button
              v-for="(m, i) in moods"
              :key="m.label"
              :aria-pressed="entry.mood === i"
              :style="{ '--tint': m.color }"
              @click="update({ ...entry, mood: entry.mood === i ? -1 : i })"
            >
              <Mood :index="i" />{{ m.label }}
            </button>
          </div>
          <textarea
            :key="selected"
            maxlength="120"
            spellcheck="false"
            aria-label="一句日记"
            v-model="note"
            :placeholder="
              moods[entry.mood]?.prompt ??
              '这一天过得怎么样？留一句话给自己吧。'
            "
          />
          <div class="actions">
            <small>{{ entry.text.length }} / 120</small>
            <template v-if="removing">
              <button @click="removing = false">取消</button>
              <button class="trash" @click="update(null)">确认删除</button>
            </template>
            <template v-else>
              <small role="status">{{
                warning ? '未保存' : pages[selected] ? '已自动保存' : '自动保存'
              }}</small>
              <button
                class="trash"
                :disabled="!pages[selected]"
                aria-label="删除当天记录"
                title="删除当天记录"
                @click="removing = true"
              >
                <Trash2 :size="16" />
              </button>
            </template>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
<style scoped>
.journal {
  min-height: 100%;
  background: #f8efd9;
  padding: clamp(10px, 2.4cqw, 20px);
  color: #3e3442;
  font-variant-numeric: tabular-nums;
}
.journal > * {
  max-width: 860px;
  margin-inline: auto;
}
.privacy,
.months,
.actions,
.summary,
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.privacy {
  font-size: 14px;
  font-weight: bold;
  color: #315e51;
  margin-bottom: 12px;
}
.warning {
  font-size: 13px;
  color: #a42e38;
  margin-bottom: 10px;
}
.spread {
  display: grid;
  grid-template-columns: 1.26fr 1fr;
  gap: 14px;
}
section {
  min-width: 0;
  background: #fffdf6;
  border: 2px solid #513f42;
  border-radius: 14px;
  box-shadow: 0 3px #513f42;
}
.calendar {
  padding: clamp(10px, 2cqw, 18px);
  display: flex;
  flex-direction: column;
}
.months {
  font-size: 18px;
}
.months button,
.actions button {
  height: 36px;
  min-width: 36px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: bold;
}
.months button {
  background: #f8ecd8;
}
.months .today {
  margin-left: auto;
  background: #ffe69a;
  padding: 0 10px;
}
.dates {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 5px;
  text-align: center;
  margin: 14px 0;
}
.dates strong {
  font-size: 13px;
  margin: 2px 0 6px;
}
.dates strong:nth-child(n + 6) {
  color: #ae4956;
}
.dates button {
  position: relative;
  font-size: 13px;
  flex-direction: column;
  justify-content: start;
  padding: 2px 0;
  gap: 0;
  line-height: 1.25;
  height: clamp(49px, 7.7cqw, 62px);
  background: var(--paper, #faf5e8);
  border: 1px solid #e6decb;
  border-radius: 8px;
}
.dates button[aria-current] {
  color: #a03933;
  font-weight: bold;
  text-decoration: underline;
}
.dates button[aria-pressed='true'] {
  border-color: #443349;
  box-shadow:
    inset 0 0 0 1px #443349,
    0 2px #443349;
}
.dates button svg {
  max-width: 95%;
  max-height: calc(100% - 16px);
}
.summary {
  margin-top: auto;
  justify-content: space-between;
  font-size: 12px;
  color: #715953;
  flex-wrap: wrap;
}
.summary b {
  font-size: 13px;
}
.view {
  display: block;
  width: 100%;
  border-radius: 11px 11px 0 0;
  border-bottom: 2px solid #513f42;
}
.sheet {
  padding: 14px 14px 8px;
}
h3 {
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 17px;
}
h3 small {
  font-size: 13px;
  font-weight: normal;
}
.stickers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.stickers button {
  flex-direction: column;
  border: 2px solid transparent;
  gap: 1px;
  border-radius: 10px;
  padding: 5px 0;
  font-size: 13px;
  background: color-mix(in srgb, var(--tint) 48%, white);
}
.stickers svg {
  width: 36px;
}
.stickers button[aria-pressed='true'] {
  background: var(--tint);
  border-color: #513f42;
  box-shadow: 0 2px #513f42;
  font-weight: bold;
}
button:not(:disabled):hover {
  outline: 2px solid #856852;
  outline-offset: -2px;
}
textarea {
  display: block;
  width: 100%;
  margin: 14px 0 5px;
  padding: 8px 10px;
  line-height: 26px;
  font-size: 15px;
  resize: vertical;
  min-height: 100px;
  height: 124px;
  border-radius: 8px;
  border: 1px solid #d4bea3;
  background: repeating-linear-gradient(#fffefa 0 25px, #eee2d0 25px 26px) 0 8px;
}
.actions small {
  font-size: 12px;
}
.actions small:first-child {
  margin-right: auto;
}
.actions .trash {
  color: #a03945;
}
@container (max-width:640px) {
  .spread {
    grid-template-columns: 1fr;
    max-width: 450px;
  }
  .privacy {
    font-size: 13px;
    justify-content: center;
    margin-bottom: 9px;
  }
  .months {
    font-size: 16px;
    gap: 5px;
  }
  .dates {
    margin: 6px 0 8px;
    gap: 4px;
  }
  .dates strong {
    margin: 0;
  }
  .dates button {
    height: clamp(39px, 11cqw, 49px);
    padding: 0;
    font-size: 12px;
    justify-content: center;
  }
  .dates button svg {
    max-height: calc(100% - 15px);
  }
  .summary {
    font-size: 11px;
  }
  .sheet {
    padding: 10px;
  }
  .stickers button {
    flex-direction: row;
    gap: 4px;
  }
  .stickers svg {
    width: 28px;
  }
  textarea {
    font-size: 16px;
    margin-top: 10px;
  }
}
</style>
