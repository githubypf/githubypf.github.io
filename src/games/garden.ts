export const seeds = [
  { name: '胡萝卜', cost: 0, seconds: 15, value: 4 },
  { name: '番茄', cost: 4, seconds: 35, value: 14 },
  { name: '玉米', cost: 9, seconds: 80, value: 30 },
  { name: '茄子', cost: 15, seconds: 180, value: 54 },
  { name: '南瓜', cost: 36, seconds: 600, value: 150 },
]
export const saveKey = 'ypf-garden-v1'
export const expansion = [30, 65, 120]
export const orders = [
  { seed: 0, count: 3, reward: 10 },
  { seed: 1, count: 3, reward: 18 },
  { seed: 2, count: 4, reward: 35 },
  { seed: 3, count: 3, reward: 60 },
  { seed: 4, count: 2, reward: 100 },
]
export type Plot = { seed: number; ready: number; watered: boolean }
export type Garden = {
  coins: number
  sold: number
  ordersDone: number
  delivered: number
  plots: (Plot | null)[]
}
export function plant(seed: number, now: number): Plot {
  return { seed, ready: now + seeds[seed].seconds * 1000, watered: false }
}
export function start(now: number): Garden {
  return {
    coins: 20,
    sold: 0,
    ordersDone: 0,
    delivered: 0,
    plots: [
      plant(0, now - 15000),
      null,
      plant(1, now - 21000),
      null,
      plant(0, now - 3000),
      null,
    ],
  }
}
export function load(raw: string): Garden {
  const g: Garden = JSON.parse(raw)
  if (
    ![g.coins, g.sold, g.ordersDone, g.delivered].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    !Array.isArray(g.plots) ||
    g.plots.length < 6 ||
    g.plots.length > 9 ||
    !g.plots.every(
      (p) =>
        p === null ||
        (Number.isInteger(p.seed) &&
          seeds[p.seed] &&
          Number.isFinite(p.ready) &&
          typeof p.watered === 'boolean'),
    )
  ) {
    throw new Error('Invalid save')
  }
  return g
}
export function harvest(g: Garden, i: number, now: number) {
  const plot = g.plots[i]
  if (!plot || plot.ready > now) return 0
  g.plots[i] = null
  g.sold++
  let gain = seeds[plot.seed].value
  const order = orders[g.ordersDone % orders.length]
  if (order.seed === plot.seed && ++g.delivered >= order.count) {
    gain += order.reward
    g.ordersDone++
    g.delivered = 0
  }
  g.coins += gain
  return gain
}
