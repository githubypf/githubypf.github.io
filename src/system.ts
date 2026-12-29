import { defineAsyncComponent, reactive, ref, watch, type Component } from 'vue'
export interface Application {
  id: string
  title: string
  icon: string
  component?: Component
  url?: string
  desktop?: boolean
  dock?: boolean
  width?: number
  height?: number
}
export const github = 'https://github.com/githubypf'
export const now = ref(new Date())
export const currentGame = ref('')
export const studioLinks = [
  {
    app: 'studio',
    id: 'pixel',
    title: '照片像素化',
    words: '照片 马赛克 调色',
  },
  { app: 'studio', id: 'draw', title: '像素手绘', words: '画板 画画' },
  { app: 'studio', id: 'frame', title: '拍立得', words: '照片 贴纸 相框 边框' },
  { app: 'studio', id: 'beads', title: '拼豆图纸', words: '十字绣 色卡 网格' },
  {
    app: 'studio',
    id: 'compress',
    title: '图片压缩',
    words: '照片 缩小 格式 转换 WebP JPG',
  },
] as const
export type StudioMode = (typeof studioLinks)[number]['id']
export const activityLinks = [
  ...studioLinks,
  {
    app: 'tools',
    id: 'collage',
    title: '照片拼贴',
    words: '图片 拼图 相片 照片 拼接 长图 横拼 海报 相纸',
  },
  {
    app: 'tools',
    id: 'ocr',
    title: '图片识字',
    words: 'OCR 图片 文字提取 截图 识别 中文 英文',
  },
  {
    app: 'tools',
    id: 'paint',
    title: '经典画图',
    words: '涂鸦 绘画 截图 标注 箭头 填充 画板',
  },
  {
    app: 'tools',
    id: 'pdf',
    title: 'PDF 制作',
    words: '图片转 PDF 照片 文档 信笺 排版',
  },
  { app: 'tools', id: 'flow', title: '流程图', words: '时序图 画图 分支 节点' },
  {
    app: 'tools',
    id: 'lab',
    title: '代码实验室',
    words: 'HTML CSS JS JavaScript 前端 网页 运行 预览',
  },
  {
    app: 'tools',
    id: 'mind',
    title: '思维导图',
    words: '大纲 Markdown 脑图 分支 笔记',
  },
  {
    app: 'tools',
    id: 'card',
    title: '文字卡片',
    words: '摘抄 分享 句子 海报 金句',
  },
  {
    app: 'tools',
    id: 'qr',
    title: '二维码',
    words: 'QR Code 码图 生成 识别 扫码',
  },
  { app: 'tools', id: 'json', title: 'JSON 格式化', words: '美化 压缩 校验' },
  { app: 'tools', id: 'time', title: '时间戳', words: '日期 毫秒 时间转换' },
  { app: 'tools', id: 'base', title: 'Base64', words: '编码 解码' },
  { app: 'tools', id: 'url', title: 'URL 编解码', words: '网址 链接 转义' },
  { app: 'tools', id: 'count', title: '字数统计', words: '英文单词 汉字 字符' },
  { app: 'tools', id: 'color', title: '颜色转换', words: 'HEX RGB 拾色' },
  {
    app: 'tools',
    id: 'wheel',
    title: '决定转盘',
    words: '抽签 随机 选择 吃什么',
  },
  { app: 'tools', id: 'swatches', title: '配色灵感', words: '调色 颜色 色卡' },
  { app: 'tools', id: 'compare', title: '文本对比', words: '差异 比较 diff' },
] as const
export const toolRequest = ref('')
export const studioRequest = ref<StudioMode>()
export function openStudio(mode: StudioMode) {
  studioRequest.value = mode
  openApp('studio')
}
export function openActivity(link: (typeof activityLinks)[number]) {
  if (link.app === 'studio') return openStudio(link.id)
  openTool(link.id)
}
export type ToolId = Extract<
  (typeof activityLinks)[number],
  { app: 'tools' }
>['id']
export function openTool(id: ToolId) {
  toolRequest.value = id
  openApp('tools')
}
export const newsTab = ref<'daily' | 'trending'>(
  location.hash === '#/app/trending' ? 'trending' : 'daily',
)
export const apps: Application[] = [
  {
    id: 'about',
    title: '关于我',
    icon: 'mac',
    dock: true,
    width: 480,
    height: 410,
    component: defineAsyncComponent(() => import('./apps/About.vue')),
  },
  {
    id: 'blog',
    title: '我的文章',
    icon: 'folder',
    desktop: true,
    component: defineAsyncComponent(() => import('./apps/Blog.vue')),
  },
  {
    id: 'photos',
    title: '图片',
    icon: 'photos',
    desktop: true,
    width: 744,
    height: 704,
    component: defineAsyncComponent(() => import('./apps/Photos.vue')),
  },
  {
    id: 'guestbook',
    title: '留言簿',
    icon: 'letter',
    desktop: true,
    width: 760,
    height: 650,
    component: defineAsyncComponent(() => import('./apps/Guestbook.vue')),
  },
  {
    id: 'news',
    title: '每日新闻',
    icon: 'news',
    desktop: true,
    width: 864,
    height: 660,
    component: defineAsyncComponent(() => import('./apps/News.vue')),
  },
  {
    id: 'tools',
    title: '工具箱',
    icon: 'tools',
    width: 864,
    height: 670,
    desktop: true,
    component: defineAsyncComponent(() => import('./apps/Tools.vue')),
  },
  {
    id: 'games',
    title: '游戏中心',
    icon: 'games',
    width: 900,
    height: 660,
    desktop: true,
    component: defineAsyncComponent(() => import('./apps/Games.vue')),
  },
  { id: 'github', title: 'GitHub', icon: 'github', url: github },
  {
    id: 'music',
    title: '音乐播放器',
    icon: 'music',
    dock: true,
    width: 412,
    height: 538,
    component: defineAsyncComponent(() => import('./apps/Player.vue')),
  },
  {
    id: 'studio',
    title: '像素工坊',
    icon: 'studio',
    desktop: true,
    width: 788,
    height: 682,
    component: defineAsyncComponent(() => import('./apps/Studio.vue')),
  },
  {
    id: 'outing',
    title: '山湖假日',
    icon: 'outing',
    width: 844,
    height: 692,
    component: defineAsyncComponent(() => import('./apps/Outing.vue')),
  },
  {
    id: 'fair',
    title: '山湖夜市',
    icon: 'fair',
    width: 844,
    height: 688,
    component: defineAsyncComponent(() => import('./fair/Fair.vue')),
  },
  {
    id: 'wardrobe',
    title: '萌宠衣柜',
    icon: 'wardrobe',
    width: 600,
    height: 590,
    component: defineAsyncComponent(() => import('./wardrobe/Wardrobe.vue')),
  },
  {
    id: 'kitchen',
    title: '菜园厨房',
    icon: 'kitchen',
    width: 820,
    height: 680,
    component: defineAsyncComponent(() => import('./kitchen/Kitchen.vue')),
  },
  {
    id: 'puzzle',
    title: '旅行拼图',
    icon: 'puzzle',
    width: 820,
    height: 680,
    component: defineAsyncComponent(() => import('./puzzle/Puzzle.vue')),
  },
  {
    id: 'aquarium',
    title: '桌面水族箱',
    icon: 'aquarium',
    width: 770,
    height: 660,
    component: defineAsyncComponent(() => import('./apps/FishTank.vue')),
  },
  {
    id: 'treasure',
    title: '寻宝册',
    icon: 'treasure',
    width: 616,
    height: 680,
    component: defineAsyncComponent(() => import('./passport/Passport.vue')),
  },
  {
    id: 'tasks',
    title: '今日清单',
    icon: 'tasks',
    desktop: true,
    width: 720,
    height: 620,
    component: defineAsyncComponent(() => import('./tasks/Tasks.vue')),
  },
  {
    id: 'dates',
    title: '纪念日',
    icon: 'dates',
    desktop: true,
    width: 740,
    height: 640,
    component: defineAsyncComponent(() => import('./dates/Dates.vue')),
  },
  {
    id: 'focus',
    title: '专注小屋',
    icon: 'focus',
    dock: true,
    width: 760,
    height: 680,
    component: defineAsyncComponent(() => import('./focus/Focus.vue')),
  },
  {
    id: 'journal',
    title: '心情日历',
    icon: 'journal',
    width: 760,
    height: 680,
    component: defineAsyncComponent(() => import('./journal/Journal.vue')),
  },
  {
    id: 'note',
    title: '便签',
    icon: 'note',
    dock: true,
    width: 416,
    height: 360,
    component: defineAsyncComponent(() => import('./apps/Note.vue')),
  },
  {
    id: 'terminal',
    title: '终端',
    icon: 'terminal',
    width: 600,
    height: 400,
    component: defineAsyncComponent(() => import('./apps/Terminal.vue')),
  },
  {
    id: 'settings',
    title: '系统设置',
    icon: 'settings',
    dock: true,
    width: 520,
    height: 666,
    component: defineAsyncComponent(() => import('./apps/Settings.vue')),
  },
]
export const initial = {
  wall: 0,
  clockScene: 0,
  pet: true,
  petHints: true,
  strawHat: true,
  petName: '橘子',
  petX: -1,
  petY: -1,
  fish: 0,
  coat: 0,
  bounds: {} as Partial<
    Record<string, { x: number; y: number; w: number; h: number }>
  >,
  clock: true,
  note: true,
  animation: true,
  text: 'Hi, 我是 YPF !\n欢迎来到我的像素世界\n今天也要开心呀 ~',
}
const prefsKey = 'ypf-os-v1'
function readPrefs() {
  try {
    const data = {
      ...structuredClone(initial),
      ...JSON.parse(localStorage.getItem(prefsKey) || '{}'),
    } as typeof initial
    if (
      !data.bounds ||
      typeof data.bounds !== 'object' ||
      Array.isArray(data.bounds)
    )
      data.bounds = {}
    return data
  } catch {
    return structuredClone(initial)
  }
}
let savedPrefs = readPrefs()
export const prefs = reactive(structuredClone(savedPrefs))
export const localError = ref(false)
watch(prefs, () => {
  try {
    // Merge only the changed preferences, not another tab's stale desktop.
    const data = readPrefs()
    let changed = false
    for (const field of Object.keys(initial) as (keyof typeof initial)[]) {
      if (JSON.stringify(prefs[field]) === JSON.stringify(savedPrefs[field]))
        continue
      Object.assign(data, { [field]: prefs[field] })
      changed = true
    }
    if (!changed) return
    localStorage.setItem(prefsKey, JSON.stringify(data))
    savedPrefs = JSON.parse(JSON.stringify(prefs))
    localError.value = false
  } catch {
    localError.value = true
  }
})
function syncPreferences(event: StorageEvent) {
  if (event.key !== prefsKey && event.key !== null) return
  savedPrefs = readPrefs()
  Object.assign(prefs, structuredClone(savedPrefs))
}
window.addEventListener('storage', syncPreferences)
if (import.meta.hot)
  import.meta.hot.dispose(() =>
    window.removeEventListener('storage', syncPreferences),
  )
export const mobile = ref(false)
export const windows = reactive<
  Record<
    string,
    {
      x: number
      y: number
      w: number
      h: number
      z: number
      max: boolean
      hidden: boolean
    }
  >
>({})
let stack = 0
export function focusApp(id: string) {
  const win = windows[id]
  if (win) {
    win.z = ++stack
    win.hidden = false
  }
}
export function resize() {
  mobile.value = innerWidth < 700 || innerHeight < 500
  if (mobile.value) return
  for (const win of Object.values(windows)) {
    win.w = Math.min(win.w, innerWidth - 24)
    win.h = Math.min(win.h, innerHeight - 60)
    win.x = Math.max(0, Math.min(win.x, innerWidth - win.w))
    win.y = Math.max(40, Math.min(win.y, innerHeight - win.h))
  }
}
export function openApp(id: string) {
  const app = apps.find((a) => a.id === id)
  if (!app) return
  if (app.url) {
    window.open(app.url, '_blank', 'noopener,noreferrer')
    return
  }
  if (!windows[id]) {
    const w = mobile.value
        ? app.width || 780
        : Math.min(app.width || 780, innerWidth - 30),
      h = mobile.value
        ? app.height || 560
        : Math.min(app.height || 560, innerHeight - 154)
    const offset = (Object.keys(windows).length % 4) * 22
    windows[id] = {
      w,
      h,
      x: (innerWidth - w) / 2 + offset,
      y: Math.max(46, (innerHeight - h) / 2 - 25 + offset),
      ...prefs.bounds[id],
      max: false,
      z: 0,
      hidden: false,
    }
    resize()
  }
  focusApp(id)
}
export function showDesktop() {
  Object.values(windows).forEach((w) => (w.hidden = true))
}
