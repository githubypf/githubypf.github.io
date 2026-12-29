import { reactive, ref, computed, watch } from 'vue'
import {
  apps,
  currentGame,
  mobile,
  prefs,
  localError,
  openApp,
  windows,
} from './system'
import { toast, copyLink, type Entry } from './context'
import {
  Pin,
  PinOff,
  EyeOff,
  Eye,
  Link,
  Info,
  SquareArrowOutUpRight,
  X,
  Minus,
  PanelTopClose,
} from 'lucide-vue-next'

export type Folder = { id: string; title: string; icon: string; ids: string[] }
export type Note = {
  id: string
  text: string
  color: string
  x?: number
  y?: number
}
export const colors = ['#fff2a9', '#ffcfc9', '#c9f3db', '#c6e7ff', '#e1d6ff']
const defaults = {
  pinned: apps.filter((a) => a.dock).map((a) => a.id),
  hidden: [] as string[],
  positions: {} as Record<string, number>,
  sort: 'default',
  size: 1,
  icons: true,
  twelve: false,
  folders: [] as Folder[],
  favorites: [] as string[],
  notes: [{ id: 'home', text: prefs.text, color: colors[0] }] as Note[],
}
function load() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem('ypf-desktop-v2') || '{}'),
    } as typeof defaults
  } catch {
    return defaults
  }
}
export const desk = reactive(load())
let timer: number,
  dirty = false
function save() {
  if (!dirty) return
  try {
    localStorage.setItem('ypf-desktop-v2', JSON.stringify(desk))
    dirty = false
  } catch {
    localError.value = true
    toast('空间不足，桌面修改未保存')
  }
}
watch(
  desk,
  () => {
    dirty = true
    clearTimeout(timer)
    timer = window.setTimeout(save, 100)
  },
  { flush: 'sync' },
)
window.addEventListener('pagehide', save)
export const selectedNote = ref(desk.notes[0].id)
export const currentNote = computed(
  () => desk.notes.find((n) => n.id === selectedNote.value) || desk.notes[0],
)
export function addNote() {
  const id = crypto.randomUUID()
  desk.notes.push({
    id,
    text: '',
    color: colors[desk.notes.length % colors.length],
  })
  selectedNote.value = id
  prefs.note = true
  if (mobile.value || (windows.note && !windows.note.hidden)) openApp('note')
  toast('已新建便签')
}
export function removeNote(note: Note) {
  if (note.text && !confirm('删除这张便签及其内容？')) return
  desk.notes = desk.notes.filter((n) => n.id !== note.id)
  if (!desk.notes.length) {
    desk.notes.push({ id: 'home', text: '', color: colors[0] })
    prefs.note = false
  }
  selectedNote.value = desk.notes[0].id
}
export function toggle(list: string[], id: string) {
  const i = list.indexOf(id)
  if (i === -1) list.push(id)
  else list.splice(i, 1)
}
export function closeApp(id: string) {
  if (id === 'games') currentGame.value = ''
  if (
    location.hash === '#/app/' + id ||
    location.hash.startsWith('#/app/' + id + '/') ||
    (id === 'news' && location.hash === '#/app/trending') ||
    (id === 'blog' && location.hash.startsWith('#/post/'))
  )
    history.replaceState(null, '', location.pathname + location.search)
  delete windows[id]
}
export const dock = computed(() =>
  apps.filter((a) => desk.pinned.includes(a.id) || windows[a.id]),
)
export const info = ref('')
export function appMenu(id: string, inDock = false): Entry[] {
  const app = apps.find((a) => a.id === id)!
  const pinned = desk.pinned.includes(id)
  const items: Entry[] = [
    {
      label: windows[id] ? '显示窗口' : '打开应用',
      icon: SquareArrowOutUpRight,
      action: () => openApp(id),
    },
  ]
  if (inDock && windows[id]) {
    if (!windows[id].hidden)
      items.push({
        label: '最小化',
        icon: Minus,
        action: () => (windows[id].hidden = true),
      })
    items.push({ label: '关闭应用', icon: X, action: () => closeApp(id) })
  }
  if (inDock && Object.keys(windows).some((other) => other !== id))
    items.push({
      label: '关闭其他窗口',
      icon: PanelTopClose,
      action: () => {
        for (const other of Object.keys(windows))
          if (other !== id) closeApp(other)
      },
    })
  items.push({
    label: pinned ? '取消固定' : '固定到程序坞',
    line: true,
    icon: pinned ? PinOff : Pin,
    action: () => toggle(desk.pinned, id),
  })
  if (app.desktop || (mobile.value && id === 'note')) {
    const hidden = desk.hidden.includes(id)
    items.push({
      label: hidden ? '显示在桌面' : '从桌面隐藏',
      icon: hidden ? Eye : EyeOff,
      action: () => toggle(desk.hidden, id),
    })
  }
  items.push(
    {
      label: '复制应用链接',
      line: true,
      icon: Link,
      action: () =>
        copyLink(
          app.url || location.origin + location.pathname + '#/app/' + id,
        ),
    },
    { label: '应用信息', icon: Info, action: () => (info.value = id) },
  )
  return items
}
export function resetLayout() {
  prefs.bounds = {}
  desk.positions = {}
  desk.hidden = []
  desk.sort = 'default'
  desk.size = 1
  desk.icons = true
  desk.pinned = apps.filter((a) => a.dock).map((a) => a.id)
  for (const n of desk.notes) {
    delete n.x
    delete n.y
  }
}
