<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  PenLine,
  Trash2,
  ArrowLeft,
  RefreshCw,
  Search,
  Send,
  Heart,
  MailOpen,
} from 'lucide-vue-next'
import {
  readLetters,
  writeLetter,
  type Letter,
  type Page,
  type Draft,
} from '../guestbook'
import { toast } from '../context'
const props = defineProps<{ active: boolean }>()
const book = ref<Page>({ items: [], total: 0 })
const loading = ref(false),
  saving = ref(false),
  error = ref(''),
  formError = ref('')
const text = ref(''),
  mine = ref(false),
  page = ref(0)
const editing = ref<string | null>(null),
  writing = ref(false),
  removing = ref('')
let draft: Draft = { nickname: '', message: '', paper: 0 }
const letter = ref<Draft>({ ...draft })
const top = ref<HTMLElement>()
const pages = computed(() => Math.ceil(book.value.total / 12))
const canSend = computed(
  () =>
    letter.value.nickname.trim() &&
    letter.value.message.trim() &&
    !saving.value,
)
let searchTimer: number,
  request = 0,
  timer: number,
  lastRead = 0
function goTop() {
  top.value?.parentElement?.scrollTo(0, 0)
}
function date(value: string) {
  return new Date(value).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}
async function refresh(): Promise<void> {
  clearTimeout(searchTimer)
  const seq = ++request
  loading.value = true
  error.value = ''
  try {
    const result = await readLetters(text.value.trim(), mine.value, page.value)
    if (request !== seq) return
    if (page.value > 0 && !result.items.length) {
      page.value = Math.max(0, Math.ceil(result.total / 12) - 1)
      return refresh()
    }
    book.value = result
    lastRead = Date.now()
  } catch (e) {
    if (request === seq) error.value = (e as Error).message
  } finally {
    if (request === seq) loading.value = false
  }
}
function check() {
  if (
    props.active &&
    !writing.value &&
    !saving.value &&
    !loading.value &&
    !removing.value &&
    !document.hidden &&
    Date.now() - lastRead > 60000
  )
    refresh()
}
function filter(own: boolean) {
  mine.value = own
  page.value = 0
  removing.value = ''
  refresh()
}
function search() {
  request++
  page.value = 0
  removing.value = ''
  clearTimeout(searchTimer)
  searchTimer = window.setTimeout(refresh, 320)
}
function turn(diff: number) {
  page.value += diff
  removing.value = ''
  goTop()
  refresh()
}
function compose(item?: Letter) {
  if (saving.value) return
  editing.value = item?.id || null
  letter.value = item
    ? { nickname: item.nickname, message: item.message, paper: item.paper }
    : { ...draft }
  writing.value = true
  removing.value = ''
  formError.value = ''
  nextTick(goTop)
}
function back() {
  if (!editing.value) draft = { ...letter.value }
  writing.value = false
  formError.value = ''
  nextTick(goTop)
}
async function submit() {
  if (!canSend.value) return
  saving.value = true
  formError.value = ''
  try {
    await writeLetter(
      editing.value ? 'edit' : 'create',
      editing.value,
      letter.value,
    )
    toast(editing.value ? '留言已更新' : '已寄出，谢谢你来坐坐！')
    if (!editing.value)
      draft = {
        nickname: letter.value.nickname,
        message: '',
        paper: letter.value.paper,
      }
    writing.value = false
    page.value = 0
    text.value = ''
    await refresh()
    goTop()
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}
async function remove(item: Letter) {
  if (!item.owned || saving.value) return
  saving.value = true
  formError.value = ''
  try {
    await writeLetter('delete', item.id)
    removing.value = ''
    toast('留言已删除')
    await refresh()
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}
function confirmDelete(item: Letter) {
  removing.value = item.id
  formError.value = ''
}
watch(() => props.active, check)
onMounted(() => {
  refresh()
  timer = window.setInterval(check, 60000)
  document.addEventListener('visibilitychange', check)
  window.addEventListener('online', check)
})
onUnmounted(() => {
  clearTimeout(searchTimer)
  clearInterval(timer)
  request++
  document.removeEventListener('visibilitychange', check)
  window.removeEventListener('online', check)
})
</script>
<template>
  <div ref="top" class="book">
    <template v-if="!writing">
      <header>
        <div>
          <h2>见字如面<span> ♥</span></h2>
          <p>今天过得怎么样？<br />留句话吧，哪怕只是一声「嗨」。</p>
          <button class="send" :disabled="saving" @click="compose()">
            <PenLine :size="16" />写留言
          </button>
        </div>
        <svg
          viewBox="0 0 168 104"
          shape-rendering="crispEdges"
          aria-hidden="true"
        >
          <path
            fill="#fffdf3"
            d="M4 35h8v-6h8v-5h14v5h5v5h9v6H4zM118 23h6v-5h7v-5h16v6h6v4h8v5h-43z"
          />
          <path
            fill="#93b583"
            d="M0 104v-6h15v-6h20v-6h23v-5h47v4h11v-7h4v-6h12v4h5v13h9v5h14v5h8v5z"
          />
          <path fill="#b9cf87" d="M18 104v-5h15v-6h23v-4h52v5h15v5h10v5z" />
          <path fill="#643a3c" d="M78 53h15v41H78zM45 61h75v9H45z" />
          <path fill="#c78853" d="M81 68h9v23h-9zM48 63h69v4H48z" />
          <path
            fill="#61343a"
            d="M45 62V37h3v-6h4v-4h6v-3h46v3h6v4h5v7h3v24z"
          />
          <path fill="#e55b50" d="M64 27h39v3h6v4h4v6h2v19H74V37h-3v-6h-7z" />
          <path fill="#ff9573" d="M68 28h34v3H71v4h-3zM76 37h34v4H76z" />
          <path fill="#902f42" d="M48 59V38h3v-5h4v-4h9v4h4v6h3v20z" />
          <path
            fill="#412c3e"
            d="M51 40h17v7H51zM96 16h4v33h-4zM94 46h8v5h-8z"
          />
          <path fill="#fcf6d5" d="M99 16h17v10H99zM40 43h25v12H40z" />
          <path
            fill="#d08061"
            d="M40 43h4v2h4v2h8v-2h4v-2h4v3h-5v3h-4v2h-6v-2h-5v-2h-4z"
          />
          <path
            fill="#e6515c"
            d="M76 4h7v3h4V4h7v3h3v6h-3v3h-4v3h-3v3h-4v-3h-4v-3h-3v-3h-3V7h3z"
            transform="translate(-14 1)"
          />
          <g
            v-for="(pt, i) in ['22 79', '39 88', '60 78', '114 81', '141 86']"
            :key="pt"
            :transform="'translate(' + pt + ')'"
          >
            <path fill="#518465" d="M0 4h2v12H0zM2 9h5v3H2zM-4 6h4v3h-4z" />
            <path
              :fill="i % 2 ? '#ff8b79' : '#fff9db'"
              d="M-1 -5h4v3h3v4H3v3h-4V2h-3v-4h3z"
            />
            <path fill="#ffb448" d="M-1 -2h4v4h-4z" />
          </g>
        </svg>
      </header>
      <div class="filters">
        <button :aria-pressed="!mine" @click="filter(false)">全部留言</button>
        <button :aria-pressed="mine" @click="filter(true)">我的留言</button>
        <label
          ><Search :size="16" /><input
            type="search"
            maxlength="100"
            v-model="text"
            placeholder="搜索昵称或内容"
            aria-label="搜索留言"
            @input="search"
        /></label>
        <button title="刷新留言" :disabled="loading" @click="refresh">
          <RefreshCw :size="16" />
        </button>
      </div>
      <div class="state" v-if="error" role="alert">
        {{ error }} <button @click="refresh">重试</button>
      </div>
      <div class="state" v-else-if="!book.items.length" aria-live="polite">
        <template v-if="loading">正在收信…</template>
        <template v-else>
          <MailOpen :size="32" stroke-width="1.5" />
          <b>{{
            text.trim()
              ? '没有找到这条留言'
              : mine
                ? '这台设备还没有寄出过留言'
                : '第一张明信片，留给你'
          }}</b>
          <span>{{
            text.trim()
              ? '试试另一个关键词。'
              : mine
                ? '这里显示用当前浏览器发布的留言。'
                : '可以说说窗外的天气，或是今天遇见的一件小事。'
          }}</span>
        </template>
      </div>
      <template v-else>
        <div class="count">{{ book.total }} 条留言 · 最新在前</div>
        <div class="wall">
          <article
            v-for="item in book.items"
            :key="item.id"
            :class="'paper tone' + item.paper"
          >
            <div class="author">
              <span class="avatar">{{ [...item.nickname][0] }}</span><b>{{
                item.nickname
              }}</b
              ><small v-if="item.owned">我</small>
              <Heart class="stamp" :size="18" fill="currentColor" />
            </div>
            <p>{{ item.message }}</p>
            <footer>
              <time
                >{{ date(item.created_at)
                }}{{ item.edited_at ? ' · 已编辑' : '' }}</time
              >
              <template v-if="item.owned">
                <button
                  :disabled="saving"
                  @click="compose(item)"
                  title="编辑留言"
                >
                  <PenLine :size="14" />编辑
                </button>
                <button
                  :disabled="saving"
                  @click="confirmDelete(item)"
                  title="删除留言"
                >
                  <Trash2 :size="14" />删除
                </button>
              </template>
            </footer>
            <div v-if="removing === item.id" class="confirm">
              <span>删除后无法恢复。</span>
              <button :disabled="saving" @click="removing = ''">取消</button>
              <button class="danger" :disabled="saving" @click="remove(item)">
                确认删除
              </button>
              <small v-if="formError">{{ formError }}</small>
            </div>
          </article>
        </div>
        <div class="pages" v-if="pages > 1">
          <button :disabled="!page || loading" @click="turn(-1)">上一页</button>
          {{ page + 1 }} / {{ pages }}
          <button :disabled="page >= pages - 1 || loading" @click="turn(1)">
            下一页
          </button>
        </div>
      </template>
    </template>
    <template v-else>
      <button class="back" :disabled="saving" @click="back">
        <ArrowLeft :size="16" />返回留言簿
      </button>
      <form :class="'paper tone' + letter.paper" @submit.prevent="submit">
        <div class="author">
          <h2>{{ editing ? '修改留言' : '写一张明信片' }}</h2>
          <Pixel name="letter" />
        </div>
        <label
          >你的昵称<input
            v-model="letter.nickname"
            autocomplete="nickname"
            maxlength="20"
            required
            placeholder="怎么称呼你？"
        /></label>
        <label
          >想说的话<textarea
            v-model="letter.message"
            maxlength="500"
            rows="5"
            required
            placeholder="最近有什么想分享的？"
          ></textarea>
        </label>
        <div class="options">
          <button
            type="button"
            v-for="(name, i) in ['蜜桃', '奶油', '薄荷', '丁香']"
            :key="name"
            :title="name"
            :aria-label="name"
            :aria-pressed="letter.paper === i"
            :class="'tone' + i"
            @click="letter.paper = i"
          ></button>
          <small>{{ letter.message.length }} / 500</small>
        </div>
        <p class="notice">
          留言和昵称会公开展示，请勿填写联系方式等隐私信息。只有这个浏览器保存了你的编辑和删除凭据，清除网站数据后将无法找回。
        </p>
        <p v-if="formError" role="alert">{{ formError }}</p>
        <button type="submit" class="send" :disabled="!canSend">
          <Send :size="16" />{{
            saving ? '正在保存…' : editing ? '保存修改' : '公开留言'
          }}
        </button>
      </form>
    </template>
  </div>
</template>
<style scoped>
.book {
  min-height: 100%;
  padding: clamp(14px, 3.8cqw, 26px);
  background: #fffaf0 radial-gradient(#e9dacc 0.8px, transparent 1px) 0 0/16px
    16px;
  color: #523835;
  --red: #a03d38;
}
header {
  background: linear-gradient(110deg, #fff1d2, #ffd9c6);
  border: 1px solid #e8ba98;
  border-radius: 17px;
  padding: 22px 26px;
  position: relative;
  overflow: hidden;
}
header > div {
  position: relative;
  z-index: 1;
  pointer-events: none;
}
header button {
  pointer-events: auto;
}
header > svg {
  position: absolute;
  bottom: 0;
  right: 2%;
  width: 45%;
  max-height: 92%;
}
h2 {
  font-size: 23px;
  margin: 0;
  letter-spacing: 1px;
}
header h2 {
  font-size: 28px;
  letter-spacing: 3px;
}
header h2 span,
.stamp {
  color: #d75954;
}
header p {
  font-size: 14px;
  line-height: 1.75;
  margin: 6px 0 14px;
}
button {
  font-weight: 600;
  font-size: 14px;
}
.send {
  background: #b84942;
  color: white;
  padding: 9px 18px;
  border-radius: 10px;
  box-shadow: 0 3px #7f3935;
}
.send:hover {
  background: #a83c36;
}
.filters,
.author,
footer,
.options,
.pages,
.confirm,
.filters label {
  display: flex;
  align-items: center;
  gap: 10px;
}
.filters {
  margin: 18px 0 14px;
  flex-wrap: wrap;
  gap: 6px;
}
.filters button {
  padding: 8px 11px;
  border-radius: 9px;
}
.filters button:hover,
.filters button[aria-pressed='true'] {
  background: #f9ddc9;
  color: #863731;
}
.filters label {
  margin-left: auto;
  background: #fffefa;
  border: 1px solid #ddc6b7;
  border-radius: 9px;
  padding: 8px 11px;
}
.filters input {
  border: 0;
  outline: 0;
  box-shadow: none;
  background: none;
  padding: 0;
  border-radius: 0;
  font-size: 14px;
  width: 157px;
}
.filters label:focus-within {
  outline: 2px solid #ad6352;
}
.state {
  display: grid;
  place-items: center;
  gap: 9px;
  text-align: center;
  padding: clamp(30px, 8cqw, 72px) 18px;
  color: #805c50;
  background: #fffdf8e8;
  border: 1px dashed #dbbdae;
  border-radius: 16px;
}
.state b {
  font-size: 18px;
  color: #583b33;
}
.state span,
.count,
.notice {
  font-size: 13px;
  color: #75554a;
}
.state svg {
  color: #c96152;
}
.count {
  margin: 0 0 12px;
}
.tone0 {
  --bg: #ffede5;
  --accent: #f6ad99;
}
.tone1 {
  --bg: #fff5d4;
  --accent: #efca6d;
}
.tone2 {
  --bg: #e9f5e9;
  --accent: #99d1ab;
}
.tone3 {
  --bg: #f4eeff;
  --accent: #c6b2eb;
}
.wall {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
  align-items: start;
}
.paper {
  background: linear-gradient(150deg, #ffffff7d, transparent), var(--bg);
  border: 1px solid #6d4c3b33;
  padding: 17px;
  border-radius: 12px;
  box-shadow: 0 3px 0 #67351410;
  overflow-wrap: anywhere;
}
article p {
  white-space: pre-wrap;
  line-height: 1.9;
  margin: 15px 0 20px;
}
.stamp,
.pixel,
.options small {
  margin-left: auto;
}
.stamp {
  opacity: 0.72;
  flex: none;
}
.avatar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background: var(--accent);
  border-radius: 50%;
  flex: none;
  font-weight: bold;
}
.author b {
  min-width: 0;
}
.author small {
  color: #744b40;
  flex: none;
}
footer,
.confirm {
  flex-wrap: wrap;
  font-size: 12px;
  color: #75554a;
  border-top: 1px dashed #6d4c3b40;
  padding-top: 10px;
}
footer time,
.confirm span {
  margin-right: auto;
}
footer button,
.confirm button {
  font-size: 13px;
  gap: 4px;
  padding: 4px 0;
}
.confirm {
  margin-top: 8px;
}
.pages {
  justify-content: center;
  margin-top: 22px;
  gap: 18px;
}
.back {
  margin: 0 0 16px;
}
form {
  max-width: 570px;
  margin: auto;
}
form label {
  display: block;
  font-weight: 600;
  font-size: 14px;
  margin: 15px 0 0;
}
form input,
textarea {
  margin-top: 6px;
  background: #fffdf9ce;
  border: 1px solid #76533b40;
  font-weight: 400;
  font-size: 16px;
  color: #463737;
}
textarea {
  resize: vertical;
  min-height: 110px;
  line-height: 1.7;
}
form input:focus,
textarea:focus {
  border-color: #b45642;
  box-shadow: 0 0 0 2px #c4644226;
}
.options {
  margin: 12px 0 16px;
}
.options button {
  width: 26px;
  height: 26px;
  background: var(--accent);
  border-radius: 50%;
  border: 2px solid #fff;
}
.options button[aria-pressed='true'] {
  outline: 2px solid #785348;
}
[role='alert'],
.danger,
.state button {
  color: var(--red);
}
@container (max-width:600px) {
  .wall {
    grid-template-columns: 1fr;
  }
  .filters label {
    order: 3;
    flex: 0 0 100%;
    margin-top: 4px;
  }
  .filters label input {
    width: 100%;
  }
  .filters button:last-child {
    margin-left: auto;
  }
  header {
    padding: 16px;
  }
  header p {
    font-size: 13px;
  }
  header h2 {
    font-size: 23px;
  }
  header > svg {
    right: 0;
    width: 38%;
    max-height: 47%;
  }
}
</style>
