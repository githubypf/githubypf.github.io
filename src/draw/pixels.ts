export type Size = 16 | 32
export type Art = string[]
export const key = 'ypf-draw-v1'
export const colors = [
  '#202b45',
  '#596582',
  '#abb9cf',
  '#ffffff',
  '#734334',
  '#c4804b',
  '#ffab54',
  '#ffdd55',
  '#f15158',
  '#ff8d97',
  '#bc63c1',
  '#6b55ba',
  '#3773d3',
  '#59cdff',
  '#189d85',
  '#94da52',
]
export function paper(size: Size): Art {
  return Array(size * size).fill('')
}
export function valid(color: unknown): color is string {
  return typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
}
export function restore(raw: string | null) {
  const saved = JSON.parse(raw || '{}')
  const sheets = { 16: paper(16), 32: paper(32) }
  for (const n of [16, 32] as const) {
    const art = saved?.sheets?.[n]
    if (
      Array.isArray(art) &&
      art.length === n * n &&
      art.every((c) => c === '' || valid(c))
    )
      sheets[n] = art
  }
  const size: Size = saved?.size === 32 ? 32 : 16
  return {
    sheets,
    size,
    grid: saved?.grid !== false,
    ink: valid(saved?.ink) ? saved.ink : colors[0],
  }
}

// Interpolate every skipped cell when the pointer travels faster than its events.
export function stroke(art: Art, n: Size, a: number, b: number, color: string) {
  const x = a % n,
    y = Math.floor(a / n)
  const dx = (b % n) - x,
    dy = Math.floor(b / n) - y
  const steps = Math.max(1, Math.abs(dx), Math.abs(dy))
  for (let i = 0; i <= steps; i++) {
    art[
      Math.round(y + (dy * i) / steps) * n + Math.round(x + (dx * i) / steps)
    ] = color
  }
}
export function fill(art: Art, n: Size, index: number, color: string) {
  const old = art[index]
  if (old === color) return
  const pending = [index]
  while (pending.length) {
    const i = pending.pop()!
    if (art[i] !== old) continue
    art[i] = color
    if (i % n) pending.push(i - 1)
    if ((i + 1) % n) pending.push(i + 1)
    if (i >= n) pending.push(i - n)
    if (i + n < art.length) pending.push(i + n)
  }
}

export function sunflower(n: Size): Art {
  const picture = [
    '......oooo......',
    '....oooyyooo....',
    '...ooyyyyyyoo...',
    '...oyyooooyyo...',
    '..ooyobbbboyoo..',
    '..oyyobbBboyyo..',
    '..ooyyooooyyoo..',
    '...ooyyyyyyoo...',
    '.....ooYYoo.....',
    '...ggg.gg.ggg...',
    '....GggggggG....',
    '...##########...',
    '...#rrrrrrrr#...',
    '....#p#pp#p#....',
    '....#pppppp#....',
    '.....######.....',
  ]
  const palette: Record<string, string> = {
    '.': '',
    '#': colors[0],
    b: colors[4],
    B: colors[5],
    o: colors[6],
    y: colors[7],
    Y: colors[6],
    r: colors[8],
    p: colors[9],
    g: colors[14],
    G: colors[15],
  }
  const scale = n / 16
  return paper(n).map(
    (_, i) =>
      palette[picture[Math.floor(i / n / scale)][Math.floor((i % n) / scale)]],
  )
}
