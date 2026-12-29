<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import {
  apps,
  mobile,
  prefs,
  openApp,
  windows,
  type Application,
} from './system'
import {
  desk,
  appMenu,
  addNote,
  info,
  resetLayout,
  toggle,
  type Folder,
} from './desktop'
import { vContext, toast, type Entry } from './context'
import { openScenery, walls, shuffleWallpaper } from './scenery'
import { todayCount } from './tasks/store'
import {
  RefreshCw,
  Eye,
  ArrowDownAZ,
  StickyNote,
  FolderPlus,
  SquareTerminal,
  Image,
  Maximize,
  Settings,
  Info,
  FolderOpen,
  Pencil,
  Trash2,
  X,
  LayoutGrid,
  Sunset,
} from 'lucide-vue-next'
const emit = defineEmits<{ fullscreen: [] }>()
type Icon = Application | Folder
const editing = ref(false)
const dialog = ref<HTMLDialogElement>(),
  name = ref(''),
  mode = ref(''),
  folderId = ref<string>()
const folder = computed(() => desk.folders.find((f) => f.id === folderId.value))
watch(folder, (current) => {
  if (!current && folderId.value && dialog.value?.open) {
    dialog.value.close()
    toast('这个文件夹已在另一页移除')
  }
})
const details = computed(() => apps.find((a) => a.id === info.value))
const width = ref(innerWidth),
  height = ref(innerHeight)
const selected = ref<string[]>([])
function resize() {
  width.value = innerWidth
  height.value = innerHeight
}
onMounted(() => window.addEventListener('resize', resize))
onUnmounted(() => window.removeEventListener('resize', resize))
function modal(key: string, f?: Folder) {
  editing.value = key === 'folder' && !f?.ids.length
  mode.value = key
  folderId.value = f?.id
  name.value = f?.title || ''
  dialog.value?.showModal()
  nextTick(() => dialog.value?.querySelector('input')?.select())
}
watch(info, (id) => {
  if (id) modal('info')
})
function clearDialog() {
  info.value = ''
  folderId.value = undefined
}
function saveFolder() {
  const title = name.value.trim()
  if (!title) return
  if (folder.value) folder.value.title = title
  else {
    const f = { id: crypto.randomUUID(), title, ids: [], icon: 'folder' }
    desk.icons = true
    desk.folders.push(f)
    modal('folder', desk.folders.at(-1))
    return
  }
  dialog.value?.close()
}
function openFromDialog(id: string) {
  dialog.value?.close()
  openApp(id)
}
function launch(item: Icon) {
  if ('ids' in item) modal('folder', item)
  else openApp(item.id)
}
function arrange(sort: string) {
  desk.positions = {}
  desk.sort = sort
  selected.value = []
}
function desktopMenu(): Entry[] {
  const view: Entry[] = [
    ...['小图标', '中等图标', '大图标'].map((label, i) => ({
      label,
      checked: desk.size === i,
      action: () => (desk.size = i),
    })),
    {
      label: '显示桌面图标',
      line: true,
      checked: desk.icons,
      action: () => (desk.icons = !desk.icons),
    },
    {
      label: '显示时钟',
      checked: prefs.clock,
      action: () => (prefs.clock = !prefs.clock),
    },
    {
      label: '显示桌面便签',
      checked: prefs.note,
      action: () => (prefs.note = !prefs.note),
    },
    { label: '恢复默认布局', line: true, action: resetLayout },
  ]
  const list: Entry[] = [
    {
      label: '刷新桌面',
      icon: RefreshCw,
      hint: 'F5',
      action: () => location.reload(),
    },
    { label: '查看', icon: Eye, children: view },
    {
      label: '排序方式',
      icon: ArrowDownAZ,
      children: [
        ['default', '默认顺序'],
        ['name', '名称'],
        ['type', '类型'],
      ].map(([key, label]) => ({
        label,
        checked: desk.sort === key,
        action: () => arrange(key),
      })),
    },
    { label: '新建便签', icon: StickyNote, line: true, action: addNote },
    {
      label: '新建文件夹',
      icon: FolderPlus,
      action: () => {
        if (
          !mobile.value &&
          icons.value.length >= grid.value.rows * grid.value.cols
        ) {
          toast('桌面已满，请先缩小图标')
          return
        }
        modal('create')
      },
    },
    {
      label: '在终端中打开',
      icon: SquareTerminal,
      action: () => openApp('terminal'),
    },
    {
      label: '更换壁纸',
      line: true,
      icon: Image,
      children: [
        ...walls.map(({ id, title }) => ({
          label: title,
          checked: prefs.wall === id,
          action: () => (prefs.wall = id),
        })),
        {
          label: '随机切换',
          action: shuffleWallpaper,
        },
        { label: '自定义图片…', action: () => openApp('settings') },
      ],
    },
    { label: '风景时钟', icon: Sunset, action: openScenery },
  ]
  if (document.fullscreenEnabled)
    list.push({
      label: document.fullscreenElement ? '退出全屏' : '进入全屏',
      icon: Maximize,
      action: () => emit('fullscreen'),
    })
  list.push(
    {
      label: '系统设置',
      line: true,
      icon: Settings,
      action: () => openApp('settings'),
    },
    { label: '关于 YPF OS', icon: Info, action: () => openApp('about') },
  )
  return list
}
function shortcutMenu(item: Icon): Entry[] {
  if (!selected.value.includes(item.id)) selected.value = [item.id]
  if (selected.value.length > 1) {
    const ids = selected.value.filter((id) => apps.some((a) => a.id === id))
    if (ids.length)
      return [
        {
          label: '固定选中应用',
          icon: LayoutGrid,
          action: () => (desk.pinned = [...new Set([...desk.pinned, ...ids])]),
        },
        {
          label: '隐藏选中应用',
          icon: Eye,
          action: () => {
            desk.hidden = [...new Set([...desk.hidden, ...ids])]
            selected.value = []
          },
        },
        { label: '取消选择', icon: X, action: () => (selected.value = []) },
      ]
  }
  if (!('ids' in item)) return appMenu(item.id)
  return [
    { label: '打开文件夹', icon: FolderOpen, action: () => launch(item) },
    { label: '重命名', icon: Pencil, action: () => modal('rename', item) },
    {
      label: '删除文件夹',
      icon: Trash2,
      line: true,
      action: () => {
        if (!confirm('删除“' + item.title + '”？里面的应用会保留。')) return
        desk.folders = desk.folders.filter((f) => f.id !== item.id)
        delete desk.positions[item.id]
      },
    },
  ]
}
const icons = computed<Icon[]>(() => {
  const list: Icon[] = [
    ...apps.filter(
      (a) =>
        (a.desktop ||
          (mobile.value && a.id === 'note' && !desk.pinned.includes('note'))) &&
        !desk.hidden.includes(a.id),
    ),
    ...desk.folders,
  ]
  if (desk.sort === 'name')
    list.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  if (desk.sort === 'type')
    list.sort(
      (a, b) =>
        Number('ids' in b) - Number('ids' in a) || a.icon.localeCompare(b.icon),
    )
  return list
})
// Store cells, not pixels, so a change of viewport keeps the icons on screen.
const grid = computed(() => {
  const h = height.value,
    w = width.value
  const top = Math.max(52, Math.round(h * 0.08)),
    left = Math.max(12, Math.round(w * 0.02))
  const px = Math.round(
    Math.max(40, Math.min(64, h * 0.066)) * [0.8, 1, 1.22][desk.size],
  )
  const dy = px + (h <= 650 ? 34 : 58),
    dx = desk.size === 2 ? 112 : 100
  const rows = Math.max(1, Math.floor((h - top - 74) / dy)),
    cols = Math.max(1, Math.floor((w - left) / dx))
  return { top, left, px, dy, dx, rows, cols }
})
const cells = computed(() => {
  const g = grid.value,
    used = new Set<number>(),
    out: Record<string, number> = {}
  for (const a of icons.value) {
    const n = desk.positions[a.id]
    if (n >= 0 && n < g.cols * g.rows && !used.has(n)) {
      out[a.id] = n
      used.add(n)
    }
  }
  let n = 0
  for (const a of icons.value)
    if (out[a.id] === undefined) {
      while (used.has(n)) n++
      out[a.id] = n++
    }
  return out
})
const delta = ref({ x: 0, y: 0 }),
  box = ref<Record<string, string>>()
function position(id: string) {
  const g = grid.value,
    n = cells.value[id]
  return {
    x: g.left + Math.floor(n / g.rows) * g.dx,
    y: g.top + (n % g.rows) * g.dy,
  }
}
function style(id: string) {
  if (mobile.value) return {}
  const { x, y } = position(id)
  const d = selected.value.includes(id) ? delta.value : { x: 0, y: 0 }
  return {
    left: x + d.x + 'px',
    top: y + d.y + 'px',
    zIndex: d.x || d.y ? 1 : 0,
  }
}
function moveGroup() {
  const g = grid.value
  const ids = selected.value.filter((id) => cells.value[id] !== undefined)
  if (!ids.length) return
  const xs = ids.map((id) => Math.floor(cells.value[id] / g.rows)),
    ys = ids.map((id) => cells.value[id] % g.rows)
  const dx = Math.max(
    -Math.min(...xs),
    Math.min(g.cols - 1 - Math.max(...xs), Math.round(delta.value.x / g.dx)),
  )
  const dy = Math.max(
    -Math.min(...ys),
    Math.min(g.rows - 1 - Math.max(...ys), Math.round(delta.value.y / g.dy)),
  )
  const target = { ...cells.value }
  const old = ids.map((id) => target[id])
  const dest = old.map((n) => n + dx * g.rows + dy)
  const vacant = old.filter((n) => !dest.includes(n))
  for (const id in target)
    if (!ids.includes(id) && dest.includes(target[id]))
      target[id] = vacant.shift()!
  ids.forEach((id, i) => (target[id] = dest[i]))
  desk.positions = target
  desk.sort = 'custom'
}
let suppress = false
function pointer(e: PointerEvent, id?: string) {
  if (e.button !== 0) return
  if (mobile.value || e.pointerType === 'touch') {
    selected.value = []
    return
  }
  suppress = false
  if (!id) selected.value = []
  else if (e.ctrlKey || e.metaKey || e.shiftKey) {
    toggle(selected.value, id)
    suppress = true
    return
  } else if (!selected.value.includes(id)) selected.value = [id]
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  el.onpointermove = (p) => {
    const x = p.clientX - e.clientX,
      y = p.clientY - e.clientY
    if (!suppress && Math.hypot(x, y) < 5) return
    suppress = true
    if (id) {
      delta.value = { x, y }
      return
    }
    const left = Math.min(p.clientX, e.clientX),
      top = Math.min(p.clientY, e.clientY)
    box.value = {
      left: left + 'px',
      top: top + 'px',
      width: Math.abs(x) + 'px',
      height: Math.abs(y) + 'px',
    }
    selected.value = icons.value
      .filter((a) => {
        const pos = position(a.id)
        return (
          pos.x + 84 > left &&
          pos.y + grid.value.px + 26 > top &&
          pos.x + 10 < left + Math.abs(x) &&
          pos.y < top + Math.abs(y)
        )
      })
      .map((a) => a.id)
  }
  el.onlostpointercapture = (p) => {
    if (id && suppress && p.type !== 'pointercancel') moveGroup()
    el.onpointermove = null
    box.value = undefined
    delta.value = { x: 0, y: 0 }
  }
}
function activate(e: MouseEvent, item: Icon) {
  if (e.detail && suppress && !mobile.value) {
    suppress = false
    return
  }
  selected.value = []
  launch(item)
}
</script>
<template>
  <div
    class="surface"
    v-context="desktopMenu"
    @pointerdown="pointer($event)"
  ></div>
  <nav
    v-if="desk.icons"
    class="shortcuts"
    :class="{ moving: delta.x || delta.y }"
    :style="{ '--px': (mobile ? [39, 49, 60][desk.size] : grid.px) + 'px' }"
  >
    <button
      v-for="a in icons"
      :key="a.id"
      :class="{ chosen: selected.includes(a.id) }"
      :style="style(a.id)"
      :title="a.title"
      v-context="() => shortcutMenu(a)"
      @pointerdown="pointer($event, a.id)"
      @click="activate($event, a)"
    >
      <Pixel :name="a.icon" /><span>{{ a.title }}</span>
      <small
        v-if="a.id === 'tasks' && todayCount"
        class="todo-count"
        :aria-label="'今天还有' + todayCount + '件事'"
        >{{ todayCount > 99 ? '99+' : todayCount }}</small
      >
    </button>
  </nav>
  <div class="selection" v-if="box" :style="box"></div>
  <dialog ref="dialog" @close="clearDialog" @click.self="dialog?.close()">
    <div class="panel">
      <button class="quit" aria-label="关闭对话框" @click="dialog?.close()">
        <X :size="19" />
      </button>
      <template v-if="mode === 'info' && details">
        <Pixel :name="details.icon" style="width: 60px" />
        <h2>{{ details.title }}</h2>
        <p>
          {{ details.url ? '外部网站' : 'YPF OS 内置应用' }} · {{ details.id }}
        </p>
        <p>
          {{ desk.pinned.includes(details.id) ? '已固定到程序坞' : '未固定' }} ·
          {{ windows[details.id] ? '运行中' : '未运行' }}
        </p>
        <button class="btn primary" @click="openFromDialog(details.id)">
          打开应用
        </button>
      </template>
      <template v-else-if="mode === 'folder' && folder">
        <h2>{{ folder.title }}</h2>
        <div v-if="!editing" class="folder-icons">
          <button
            v-for="a in apps.filter((a) => folder?.ids.includes(a.id))"
            :key="a.id"
            @click="openFromDialog(a.id)"
          >
            <Pixel :name="a.icon" />{{ a.title }}
          </button>
        </div>
        <template v-if="editing">
          <p class="muted">勾选要放进文件夹的应用快捷方式。</p>
          <div v-for="app in apps" :key="app.id" class="folder-row">
            <button @click="openFromDialog(app.id)">
              <Pixel :name="app.icon" />{{ app.title }}
            </button>
            <input
              type="checkbox"
              v-model="folder.ids"
              :value="app.id"
              :aria-label="'添加' + app.title"
            />
          </div>
        </template>
        <button class="btn primary" @click="editing = !editing">
          {{ editing ? '完成' : '管理快捷方式' }}
        </button>
      </template>
      <form v-else @submit.prevent="saveFolder">
        <h2>{{ folder ? '重命名' : '新建文件夹' }}</h2>
        <input
          v-model="name"
          maxlength="18"
          placeholder="文件夹名称"
          required
        />
        <button
          class="btn primary"
          style="margin-top: 16px"
          :disabled="!name.trim()"
        >
          确定
        </button>
      </form>
    </div>
  </dialog>
</template>
<style scoped>
.surface {
  position: absolute;
  inset: 40px 0 0;
}
.shortcuts {
  pointer-events: none;
}
.shortcuts button {
  pointer-events: auto;
  position: relative;
}
.todo-count {
  position: absolute;
  top: 3px;
  left: calc(50% + 10px);
  min-width: 21px;
  padding: 1px 5px;
  border: 1.5px solid white;
  border-radius: 14px;
  background: #ba3559;
  box-shadow: 0 2px 3px #1a253e55;
  color: #fff;
  font:
    700 12px/16px 'Segoe UI',
    sans-serif;
  text-shadow: none;
}
.shortcuts button span {
  max-width: 92px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.shortcuts .pixel {
  width: var(--px);
}
.shortcuts button.chosen {
  background: #aadaff6e;
  box-shadow: inset 0 0 0 1px #fff;
}
@media (min-width: 700px) and (min-height: 500px) {
  .shortcuts {
    inset: 0;
    display: block;
  }
  .shortcuts button {
    position: absolute;
  }
  .shortcuts.moving {
    z-index: 99997;
  }
}
@media (max-width: 699px), (max-height: 499px) {
  .shortcuts {
    max-height: 52%;
    overflow: auto;
    scrollbar-width: none;
    pointer-events: auto;
  }
}
.selection {
  position: absolute;
  pointer-events: none;
  background: #7cc2ff4d;
  border: 1px solid #fff;
  box-shadow: 0 0 0 1px #254d894d;
  border-radius: 4px;
}
dialog {
  background: #f7fbff;
  border: 2px solid #1a253e;
  border-radius: 14px;
  padding: 0;
  width: min(370px, 92vw);
  color: inherit;
  box-shadow: 4px 5px #172e535c;
}
dialog::backdrop {
  background: #1328494a;
  backdrop-filter: blur(3px);
}
.quit {
  position: absolute;
  top: 15px;
  right: 13px;
}
h2 {
  max-width: 90%;
  overflow-wrap: anywhere;
}
.folder-icons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px 4px;
  margin: 20px auto;
}
.folder-icons button {
  flex-direction: column;
  font-size: 13px;
}
.folder-icons .pixel {
  width: 44px;
}
.folder-row {
  display: flex;
  justify-content: space-between;
  padding: 6px;
  border-top: 1px solid #cad6e5;
}
.folder-row input {
  width: 18px;
}
.folder-row + .btn,
.panel > .btn {
  margin-top: 12px;
}
@media (max-width: 699px) and (min-height: 500px) {
  .shortcuts {
    top: 29%;
    max-height: min(53%, calc(71% - 164px));
    row-gap: clamp(0px, 1.3vh, 12px);
  }
  .shortcuts button {
    padding: 4px 0;
  }
  .shortcuts .pixel {
    width: min(7.5vh, var(--px));
  }
}
@media (max-width: 699px) and (min-height: 500px) and (max-height: 740px) {
  .shortcuts {
    row-gap: clamp(0px, 5dvh - 30px, 8px);
  }
  .shortcuts button {
    padding: 1px 0;
    gap: 2px;
    font-size: 12px;
    line-height: 16px;
  }
  .shortcuts .pixel {
    width: min(var(--px), clamp(27px, 15dvh - 55px, 52px));
  }
}
</style>
