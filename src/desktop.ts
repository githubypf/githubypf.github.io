import { reactive, ref, computed, watch } from 'vue'
import {
  apps,
  currentGame,
  mobile,
  prefs,
  openApp,
  windows,
  type Application,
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
const appIds = new Set(apps.map((a) => a.id))
const defaults = {
  pinned: apps.filter((a) => a.dock).map((a) => a.id),
  hidden: [] as string[],
  added: [] as string[],
  positions: {} as Record<string, number>,
  sort: 'default',
  size: 1,
  icons: true,
  twelve: false,
  folders: [] as Folder[],
  favorites: [] as string[],
  notes: [{ id: 'home', text: prefs.text, color: colors[0] }] as Note[],
}
const desktopKey = 'ypf-desktop-v2'
export const desktopError = ref(false)
type Desktop = typeof defaults
function decode(raw: string | null): Desktop {
  const saved = JSON.parse(raw || '{}')
  const data = { ...structuredClone(defaults), ...saved } as Desktop
  for (const key of ['pinned', 'hidden', 'added', 'favorites'] as const) {
    data[key] = Array.isArray(data[key])
      ? [
          ...new Set(
            data[key].filter(
              (v) =>
                typeof v === 'string' && (key === 'favorites' || appIds.has(v)),
            ),
          ),
        ]
      : [...defaults[key]]
  }
  data.notes = Array.isArray(data.notes)
    ? data.notes.filter(
        (n) => typeof n?.id === 'string' && typeof n.text === 'string',
      )
    : []
  if (!data.notes.length) data.notes = structuredClone(defaults.notes)
  if (
    !data.positions ||
    typeof data.positions !== 'object' ||
    Array.isArray(data.positions)
  )
    data.positions = {}
  if (!Array.isArray(data.folders)) data.folders = []
  data.folders = data.folders.filter(
    (f) =>
      typeof f?.id === 'string' &&
      typeof f.title === 'string' &&
      Array.isArray(f.ids),
  )
  for (const folder of data.folders)
    folder.ids = folder.ids.filter((id) => appIds.has(id))
  const valid = new Set([...appIds, ...data.folders.map((f) => f.id)])
  for (const id of Object.keys(data.positions))
    if (!valid.has(id)) delete data.positions[id]
  // Upgrade a stock dock once. Keep custom pins and hand-placed shortcuts.
  if (!Array.isArray(saved.added)) {
    if (
      data.pinned.join(',') === 'about,blog,tools,games,note,terminal,settings'
    )
      data.pinned = [...defaults.pinned]
    data.added = apps
      .filter((a) => !a.desktop && a.id in data.positions)
      .map((a) => a.id)
  }
  return data
}
function load() {
  try {
    const data = decode(localStorage.getItem(desktopKey))
    if (!dirty) desktopError.value = false
    return data
  } catch {
    desktopError.value = true
    return structuredClone(defaults)
  }
}
let dirty = false
let baseline = load()
export const desk = reactive(structuredClone(baseline))
export const selectedNote = ref(desk.notes[0].id)
let timer: number,
  applying = false
function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b)
}
function mergeIds(old: string[], local: string[], remote: string[]) {
  const items = new Set(remote)
  for (const id of old) if (!local.includes(id)) items.delete(id)
  for (const id of local) if (!old.includes(id)) items.add(id)
  return [...items]
}
function mergeFolders(remote: Folder[]) {
  const folders = new Map(remote.map((f) => [f.id, f]))
  const localIds = new Set(desk.folders.map((f) => f.id))
  for (const old of baseline.folders) {
    if (!localIds.has(old.id) && same(folders.get(old.id), old))
      folders.delete(old.id)
  }
  for (const local of desk.folders) {
    const old = baseline.folders.find((f) => f.id === local.id)
    if (same(local, old)) continue
    const other = folders.get(local.id)
    folders.set(local.id, {
      ...local,
      title:
        old && other && old.title === local.title ? other.title : local.title,
      ids:
        old && other ? mergeIds(old.ids, local.ids, other.ids) : [...local.ids],
    })
  }
  return [...folders.values()]
}
// A change in one tab should not undo another tab's bookmark or sticky note.
function merge(remote: Desktop) {
  const merged: Desktop = JSON.parse(JSON.stringify(desk))
  for (const field of [
    'sort',
    'size',
    'icons',
    'twelve',
    'positions',
  ] as const) {
    if (same(desk[field], baseline[field]))
      Object.assign(merged, { [field]: remote[field] })
  }
  for (const field of ['pinned', 'hidden', 'added', 'favorites'] as const) {
    merged[field] = mergeIds(baseline[field], desk[field], remote[field])
  }
  merged.folders = mergeFolders(remote.folders)
  const notes = new Map(remote.notes.map((n) => [n.id, n]))
  const localIds = new Set(desk.notes.map((n) => n.id))
  for (const old of baseline.notes) {
    if (!localIds.has(old.id) && same(notes.get(old.id), old))
      notes.delete(old.id)
  }
  for (const local of desk.notes) {
    const old = baseline.notes.find((n) => n.id === local.id)
    if (same(local, old)) continue
    const other = notes.get(local.id)
    if (
      old &&
      other &&
      other.text !== old.text &&
      local.text !== old.text &&
      other.text !== local.text
    ) {
      // Preserve both texts when they changed within the debounce interval.
      const id = crypto.randomUUID()
      notes.set(id, { ...other, id })
      toast('两页同时修改了同一张便签，另一份已另存')
    }
    const entry = { ...local }
    if (old && other) {
      if (local.text === old.text) entry.text = other.text
      if (local.color === old.color) entry.color = other.color
      if (local.x === old.x && local.y === old.y) {
        entry.x = other.x
        entry.y = other.y
      }
    }
    notes.set(entry.id, entry)
  }
  merged.notes = notes.size
    ? [...notes.values()]
    : structuredClone(defaults.notes)
  return merged
}
function apply(data: Desktop) {
  applying = true
  try {
    baseline = structuredClone(data)
    for (const key of Object.keys(defaults) as (keyof Desktop)[]) {
      if (!same(data[key], desk[key])) Object.assign(desk, { [key]: data[key] })
    }
    if (!desk.notes.some((n) => n.id === selectedNote.value))
      selectedNote.value = desk.notes[0].id
  } finally {
    applying = false
  }
}
function save() {
  if (!dirty) return
  try {
    const remote = load()
    const data = same(remote, baseline)
      ? JSON.parse(JSON.stringify(desk))
      : merge(remote)
    localStorage.setItem(desktopKey, JSON.stringify(data))
    apply(data)
    dirty = false
    desktopError.value = false
  } catch {
    desktopError.value = true
    toast('空间不足，桌面修改未保存')
  }
}
export function persist() {
  if (!dirty && desktopError.value) {
    apply(load())
    return
  }
  // Two debounce timers can fire in the same frame in different tabs.
  // Serialize the read/merge/write step where Web Locks are available.
  if (navigator.locks)
    void navigator.locks.request(desktopKey, save).catch(save)
  else save()
}
watch(
  desk,
  () => {
    if (applying) return
    dirty = true
    clearTimeout(timer)
    timer = window.setTimeout(persist, 100)
  },
  { flush: 'sync' },
)
window.addEventListener('pagehide', save)
function sync(e: StorageEvent) {
  if (e.key !== desktopKey && e.key !== null) return
  if (dirty) persist()
  else apply(load())
}
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    window.removeEventListener('storage', sync)
    window.removeEventListener('pagehide', save)
    clearTimeout(timer)
    save()
  })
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
export function onDesktop(app: Application) {
  return (
    !desk.hidden.includes(app.id) &&
    (!!app.desktop || desk.added.includes(app.id))
  )
}
export function toggleShortcut(app: Application) {
  const id = app.id
  if (app.desktop) toggle(desk.hidden, id)
  else {
    const show = !onDesktop(app)
    desk.hidden = desk.hidden.filter((value) => value !== id)
    if (show !== desk.added.includes(id)) toggle(desk.added, id)
  }
  if (onDesktop(app)) desk.icons = true
}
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
  items.push({
    label: onDesktop(app) ? '从桌面隐藏' : '显示在桌面',
    icon: onDesktop(app) ? EyeOff : Eye,
    action: () => toggleShortcut(app),
  })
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
  desk.added = []
  desk.sort = 'default'
  desk.size = 1
  desk.icons = true
  desk.pinned = apps.filter((a) => a.dock).map((a) => a.id)
  for (const n of desk.notes) {
    delete n.x
    delete n.y
  }
}
