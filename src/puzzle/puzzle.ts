export const scenes = ['海上小火车', '枫叶温泉乡', '雪山极光', '暮色湖畔']
export const levels = [
  { name: '悠闲', columns: 3, rows: 2 },
  { name: '漫游', columns: 4, rows: 3 },
  { name: '挑战', columns: 6, rows: 3 },
]
export const total = scenes.length * levels.length
export const storageKey = 'ypf-puzzle-v1'

interface Board {
  tiles: number[]
  moves: number
  best: number
}
export interface Album {
  current: number
  boards: Record<number, Board>
}

export function deal(id: number, best = 0): Board {
  const { columns, rows } = levels[id % levels.length]
  const tiles = Array.from({ length: columns * rows }, (_, i) => i)
  // Sattolo's shuffle creates a single cycle. Every deal of this size
  // takes exactly n - 1 optimal swaps, so best moves remain comparable.
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i)
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  return { tiles, moves: 0, best }
}

export function exchange(board: Board, a: number, b: number) {
  const tiles = board.tiles
  if (a === b || tiles[a] === a || tiles[b] === b) return
  ;[tiles[a], tiles[b]] = [tiles[b], tiles[a]]
  board.moves++
  if (tiles.every((tile, i) => tile === i)) {
    board.best = Math.min(board.moves, board.best || Infinity)
  }
}

// The piece needed in any unfinished slot is necessarily still movable.
export function suggest(tiles: number[], from: number) {
  const a = from === -1 ? tiles.findIndex((tile, i) => tile !== i) : from
  return [a, tiles.indexOf(a)]
}

export function restore(raw: string | null): Album {
  const boards: Album['boards'] = {}
  let saved: Partial<Album> | null = null
  try {
    if (raw) saved = JSON.parse(raw)
  } catch {
    // Invalid JSON starts a fresh album.
  }
  const last = saved?.current ?? 0
  const current = Number.isInteger(last) && last >= 0 && last < total ? last : 0
  for (let id = 0; id < total; id++) {
    const b = saved?.boards?.[id]
    if (!b || !Array.isArray(b.tiles)) continue
    const { rows, columns } = levels[id % levels.length]
    const n = rows * columns
    if (
      b.tiles.length === n &&
      new Set(b.tiles).size === n &&
      b.tiles.every((t) => Number.isInteger(t) && t >= 0 && t < n) &&
      [b.moves, b.best].every((v) => Number.isSafeInteger(v) && v >= 0)
    )
      boards[id] = b
  }
  boards[current] ??= deal(current)
  return { current, boards }
}
