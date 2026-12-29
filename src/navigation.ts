import { apps, openApp, activityLinks, openActivity, newsTab } from './system'
import { goOut, places, type Place } from './outing/trip'
import { visitFlowers, visitGarden } from './adventure'
import { openScenery } from './scenery'
import { visitFair } from './fair/ticket'
import { openBook } from './passport/pages'
import { events, visitEvent } from './games/rally'

type Shortcut = {
  id: string
  title: string
  icon: string
  parent: string
  words?: string
  run: () => void
}

const routeNames: Record<Place, string> = {
  map: '山湖岛地图',
  lake: '湖边钓鱼',
  hike: '爬山远足',
  beach: '沙滩赶海',
  skip: '打水漂',
  camp: '露营 烤棉花糖',
  mail: '旅行邮局 来信',
  birds: '观鸟小径',
  cabin: '伙伴小屋',
  album: '图鉴 合照',
}

// Search results, bookmarks and links in posts all use the same destinations.
export const shortcuts: Shortcut[] = [
  ...events.map(({ id, title, hint }) => ({
    id,
    title,
    words: '游园会 ' + hint,
    icon: 'games',
    parent: 'games',
    run: () => visitEvent(id),
  })),
  {
    id: 'scoop',
    title: '捞金鱼',
    words: '抓鱼 纸网',
    icon: 'fair',
    parent: 'fair',
    run: () => visitFair('scoop'),
  },
  {
    id: 'ice',
    title: '甜品摊',
    words: '刨冰 甜点 冰淇淋',
    icon: 'fair',
    parent: 'fair',
    run: () => visitFair('ice'),
  },
  {
    id: 'sky',
    title: '湖上烟花',
    words: '放烟花 烟火',
    icon: 'fair',
    parent: 'fair',
    run: () => visitFair('sky'),
  },
  {
    id: 'scenery',
    title: '风景时钟',
    words: '动态壁纸 屏保 花田 海湾 休息',
    icon: 'outing',
    parent: '',
    run: openScenery,
  },
  {
    id: 'stamps',
    title: '寻宝印章',
    words: '草帽 彩蛋',
    icon: 'treasure',
    parent: 'treasure',
    run: () => openBook('stamps'),
  },
  {
    id: 'records',
    title: '旅行足迹',
    words: '进度 成就 收集 记录',
    icon: 'treasure',
    parent: 'treasure',
    run: () => openBook('records'),
  },
  {
    id: 'tickets',
    title: '随心逛逛',
    words: '抽签 车票 随机 出游 推荐',
    icon: 'treasure',
    parent: 'treasure',
    run: () => openBook('tickets'),
  },
  ...activityLinks.map((link) => ({
    title: link.title,
    icon: link.app,
    parent: link.app,
    id: link.id,
    words: link.words,
    run: () => openActivity(link),
  })),
  {
    id: 'garden',
    title: '晴天菜园',
    icon: 'games',
    parent: 'games',
    run: visitGarden,
  },
  {
    id: 'flowers',
    title: '蝴蝶花圃',
    words: '种花 养花 拍照',
    icon: 'games',
    parent: 'games',
    run: visitFlowers,
  },
  ...places.map((id) => ({
    id,
    title: routeNames[id],
    parent: 'outing',
    icon: id === 'mail' ? 'letter' : 'outing',
    run: () => goOut(id),
  })),
]

const paths = new Map<string, () => void>()
for (const app of apps) {
  if (!app.url) paths.set('#/app/' + app.id, () => openApp(app.id))
}
for (const item of shortcuts) {
  const parent = item.parent
  paths.set('#/app/' + (parent ? parent + '/' : '') + item.id, item.run)
}
paths.set('#/app/fair', () => visitFair())
paths.set('#/app/plan', () => {
  history.replaceState(null, '', '#/app/tools')
  openApp('tools')
})
paths.set('#/app/treasure', () => openBook('stamps'))
paths.set('#/app/news', () => {
  newsTab.value = 'daily'
  openApp('news')
})
paths.set('#/app/trending', () => {
  newsTab.value = 'trending'
  openApp('news')
})
export function launchPath(hash: string) {
  const run = paths.get(hash)
  if (!run) return false
  run()
  return true
}
