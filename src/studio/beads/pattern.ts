export interface Pattern {
  cols: number
  rows: number
  cells: number[]
  colors: { hex: string; count: number; ink: string }[]
  total: number
}

export function sample() {
  const source = document.createElement('canvas')
  const rows = [
    '.....###........###.....',
    '....#aww#......#wwa#....',
    '...#awwww#....#wwwwa#...',
    '...#awpww#....#wwpwa#...',
    '.y.#apppw#....#wpppa#.y.',
    'yyy#apppw######wpppa#yyy',
    '.y.#appwwwwwwwwwwppa#.y.',
    '...#awwwwwwwwwwwwwwa#...',
    '..#awwwwwwwwwwwwwwwwa#..',
    '..#awwwwwwwwwwwwwwwwa#..',
    '.#awwww###wwww###wwwwa#.',
    '.#awwww#w#wwww#w#wwwwa#.',
    '.#awwww###wppw###wwwwa#.',
    '.#awpppwww#ww#wwwpppwa#.',
    '..#apppwwww##wwwwpppa#..',
    '..#aawwww#g##g#wwwwaa#..',
    '...##aa##gggggg##aa##...',
    '...#w##r#gggggg#r##w#...',
    '...#aw#rrr#gg#rrr#wa#...',
    '...#aw#byrrrrrryb#wa#...',
    '....##brrrryyrrrrb##....',
    '......#bbyrrrrybb#......',
    '.......##brrrrb##.......',
    '.........######.........',
  ]
  const colors: Record<string, string> = {
    '#': '#482F44',
    w: '#FFF8DF',
    p: '#FF93AD',
    a: '#FFC998',
    g: '#60AF55',
    y: '#FFCC3A',
    r: '#FA4751',
    b: '#B82950',
  }
  source.width = source.height = rows.length
  const ctx = source.getContext('2d')!
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (!colors[ch]) return
      ctx.fillStyle = colors[ch]
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  return source
}

type Color = { r: number; g: number; b: number }
function numberInk({ r, g, b }: Color) {
  const linear = (v: number) =>
    v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return luminance > 0.179 ? '#080E19' : '#FFFFFF'
}
const distance = (a: Color, b: Color) =>
  3 * (a.r - b.r) ** 2 + 5 * (a.g - b.g) ** 2 + 2 * (a.b - b.b) ** 2
const hex = (c: Color) =>
  '#' +
  [c.r, c.g, c.b]
    .map((n) => Math.round(n).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()

// Add the most different remaining tone at each step.
// Only the sampled cells are clustered, never the full-resolution photo.
function cluster(points: Color[], limit: number) {
  const centers = [points[0]]
  const errors = points.map(() => Infinity)
  while (centers.length < limit) {
    const latest = centers[centers.length - 1]
    let farthest = 0
    points.forEach((p, i) => {
      errors[i] = Math.min(errors[i], distance(latest, p))
      if (errors[i] > errors[farthest]) farthest = i
    })
    if (errors[farthest] === 0) break
    centers.push(points[farthest])
  }
  const slots = points.map(() => -1)
  for (let pass = 0; pass < 12; pass++) {
    const sums = centers.map(() => ({ r: 0, g: 0, b: 0, n: 0 }))
    let changed = false
    points.forEach((p, i) => {
      let best = Infinity,
        slot = 0
      centers.forEach((c, j) => {
        const error = distance(p, c)
        if (error < best) {
          best = error
          slot = j
        }
      })
      if (slots[i] !== slot) changed = true
      slots[i] = slot
      const sum = sums[slot]
      sum.r += p.r
      sum.g += p.g
      sum.b += p.b
      sum.n++
    })
    if (!changed) break
    sums.forEach(({ r, g, b, n }, i) => {
      if (n) centers[i] = { r: r / n, g: g / n, b: b / n }
    })
  }
  return slots.map((i) => centers[i])
}

export function generate(
  source: HTMLCanvasElement,
  longSide: number,
  limit: number,
  smooth: boolean,
): Pattern {
  const scale = longSide / Math.max(source.width, source.height)
  const canvas = document.createElement('canvas')
  const cols = (canvas.width = Math.max(1, Math.round(source.width * scale)))
  const rows = (canvas.height = Math.max(1, Math.round(source.height * scale)))
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = smooth
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, cols, rows)
  const pixels = ctx.getImageData(0, 0, cols, rows).data
  const points: Color[] = [],
    locations: number[] = []
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    points.push({ r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] })
    locations.push(i / 4)
  }
  const cells = new Array<number>(cols * rows).fill(-1)
  const colors: Pattern['colors'] = []
  if (points.length) {
    const indices = new Map<string, number>()
    cluster(points, limit).forEach((c, i) => {
      const value = hex(c)
      if (!indices.has(value)) {
        indices.set(value, colors.length)
        colors.push({
          hex: value,
          count: 0,
          ink: numberInk(c),
        })
      }
      const index = indices.get(value)!
      colors[index].count++
      cells[locations[i]] = index
    })
  }
  return { cols, rows, cells, colors, total: points.length }
}
