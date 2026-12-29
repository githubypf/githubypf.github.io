import { load, saveKey } from '../games/garden'

export const menu = [
  { pair: [0, 1], name: '红霞蔬菜汤', note: '尝一口，酸甜刚刚好。' },
  { pair: [0, 2], name: '金粒炒饭', note: '玉米偷偷跑进了饭粒里。' },
  { pair: [0, 3], name: '彩虹烩菜', note: '给小餐桌添了两笔颜色。' },
  { pair: [0, 4], name: '暖阳浓汤', note: '把傍晚的太阳盛进碗里。' },
  { pair: [1, 2], name: '田园焗饭', note: '一掀锅盖，满屋都是香味。' },
  { pair: [1, 3], name: '番茄烧茄子', note: '今天得多添半碗米饭。' },
  { pair: [1, 4], name: '落日炖南瓜', note: '再来一块面包蘸汤吧。' },
  { pair: [2, 3], name: '金穗茄丁饭', note: '茄丁软绵绵，玉米脆生生。' },
  { pair: [2, 4], name: '南瓜玉米羹', note: '热乎乎的，慢慢喝。' },
  { pair: [3, 4], name: '秋日双蔬煲', note: '南瓜甜丝丝，秋天到了。' },
]

export function harvestCount() {
  try {
    const raw = localStorage.getItem(saveKey)
    return raw ? load(raw).sold : 0
  } catch {
    return 0
  }
}

export const kitchenKey = 'ypf-kitchen-v1'
export type Cookbook = {
  best: number[]
  meals: number
  ready: { dish: number; stars: number } | null
}
export function restore(raw: string | null): Cookbook {
  const saved = JSON.parse(raw || '{}')
  const valid = (value: number) =>
    Number.isInteger(value) && value >= 1 && value <= 3
  const dish = saved?.ready?.dish
  return {
    best: menu.map((_, i) => (valid(saved?.best?.[i]) ? saved.best[i] : 0)),
    meals:
      Number.isSafeInteger(saved?.meals) && saved.meals > 0 ? saved.meals : 0,
    ready:
      Number.isInteger(dish) && menu[dish] && valid(saved.ready.stars)
        ? { dish, stars: saved.ready.stars }
        : null,
  }
}
