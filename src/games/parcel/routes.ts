// Eight columns, six rows. A house, a doorstep and its parcel share a symbol.
export const columns = 8
export const routes = [
  {
    name: '第一封信',
    par: 4,
    hint: '一直向右，把爱心邮包推到红屋旁的爱心格。',
    rows: [
      '##....##',
      '#......#',
      '.@.1..aA',
      '#....~.#',
      '#...~~..',
      '##.####.',
    ],
  },
  {
    name: '薄荷塘',
    par: 6,
    hint: '先往右推两格，再绕到邮包下方往上推。',
    rows: [
      '#....A.#',
      '..#..a..',
      '#.......',
      '#.@1..~.',
      '~#....~~',
      '~~..#..#',
    ],
  },
  {
    name: '石板巷',
    par: 11,
    hint: '先往上推一格，再去邮包左边。别急着靠墙。',
    rows: [
      '#..~~...',
      '..#...aA',
      '........',
      '.1..#..#',
      '.@....##',
      '#..#..~~',
    ],
  },
  {
    name: '对门邻居',
    par: 15,
    hint: '两家都在等信。爱心给红屋，菱形给蓝屋。',
    rows: [
      '##.....#',
      '#...#..#',
      'Aa..2..#',
      '#.1..bB#',
      '#...@..#',
      '##.....#',
    ],
  },
  {
    name: '花篱小路',
    par: 19,
    hint: '把爱心包往右推一格，再从池塘边绕上去。',
    rows: [
      '##.A.B##',
      '#..a.b.#',
      '...#...#',
      '.@.1.2..',
      '#..~...#',
      '##....##',
    ],
  },
  {
    name: '风车坡',
    par: 19,
    hint: '菱形包先往右挪一格，给爱心包腾出上坡的路。',
    rows: [
      '#..A..##',
      '#..a...#',
      '..#..1..',
      '..2.#...',
      '.@...bB#',
      '##..~~..',
    ],
  },
  {
    name: '河湾邮路',
    par: 26,
    hint: '把爱心包推上长廊。菱形包从最右边往左推。',
    rows: [
      '##...##.',
      'Aa....2.',
      '...1....',
      '.~..#~..',
      '.@..b...',
      '#..#B..#',
    ],
  },
  {
    name: '星星镇',
    par: 30,
    hint: '星星包先往下推两格。挪开爱心包，才能绕到它左边。',
    rows: [
      '#A..B..#',
      '.a..b...',
      '..#..3..',
      '..2.1.#.',
      '..@...cC',
      '#..#..##',
    ],
  },
].map((route) => {
  const map = route.rows.join('')
  const boxes = [...'123'].map((i) => map.indexOf(i)).filter((i) => i >= 0)
  return {
    ...route,
    map,
    initial: { dog: map.indexOf('@'), boxes },
    goals: boxes.map((_, i) => map.indexOf('abc'[i])),
  }
})

export type Route = (typeof routes)[number]
export type Turn = { dog: number; boxes: number[] }
export const offsets = [1, columns, -1, -columns]
export function step(route: Route, from: number, d: number) {
  const at = from + offsets[d]
  if (
    at < 0 ||
    at >= route.map.length ||
    Math.abs((from % columns) - (at % columns)) > 1 ||
    '#~ABC'.includes(route.map[at])
  )
    return -1
  return at
}
export function move(route: Route, turn: Turn, d: number): Turn | undefined {
  const dog = step(route, turn.dog, d)
  if (dog < 0) return
  const index = turn.boxes.indexOf(dog)
  if (index < 0) return { dog, boxes: turn.boxes }
  const next = step(route, dog, d)
  if (next < 0 || turn.boxes.includes(next)) return
  const boxes = turn.boxes.slice()
  boxes[index] = next
  return { dog, boxes }
}
export const delivered = (route: Route, turn: Turn) =>
  turn.boxes.every((b, i) => b === route.goals[i])

// A tap can walk round an obstacle, but never silently pushes a parcel.
export function walk(route: Route, turn: Turn, to: number) {
  const queue = [{ at: turn.dog, steps: [] as number[] }]
  const seen = new Set([turn.dog])
  for (const node of queue) {
    if (node.at === to) return node.steps
    for (let d = 0; d < 4; d++) {
      const next = step(route, node.at, d)
      if (next < 0 || seen.has(next) || turn.boxes.includes(next)) continue
      seen.add(next)
      queue.push({ at: next, steps: [...node.steps, d] })
    }
  }
}
