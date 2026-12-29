export type Row = {
  old: number
  next: number
  text: string
  mark: '+' | '-' | ' '
}
function lines(s: string) {
  if (s.length > 1_000_000) throw Error('每段最多 100 万字符，请分段对比。')
  if (!s) return []
  const list = s.split(/\r\n?|\n/, 20001)
  if (list.length > 20000) throw Error('每段最多 2 万行，请分段对比。')
  return list
}
export function diff(before: string, after: string) {
  const a = lines(before),
    b = lines(after)
  const rows: Row[] = []
  let i = 0,
    j = 0,
    m = a.length,
    n = b.length
  function same() {
    rows.push({ text: a[i], old: ++i, next: ++j, mark: ' ' })
  }
  // Only allocate the LCS table for the changed middle, up to 8 MB.
  while (i < m && j < n && a[i] === b[j]) same()
  while (m > i && n > j && a[m - 1] === b[n - 1]) {
    m--
    n--
  }
  const width = n - j + 1,
    size = width * (m - i + 1)
  if (size > 4_000_000) throw Error('变化范围太大，请按章节分段对比。')
  const table = new Uint16Array(size)
  // Intern repeated lines so long, nearly identical strings are only read once.
  const ids = new Map<string, number>()
  function id(line: string) {
    if (!ids.has(line)) ids.set(line, ids.size)
    return ids.get(line)!
  }
  const aIds = a.map(id),
    bIds = b.map(id)
  const start = i,
    left = j
  const at = (x: number, y: number) => (x - start) * width + y - left
  for (let x = m - 1; x >= i; x--) {
    for (let y = n - 1; y >= j; y--) {
      const k = at(x, y)
      table[k] =
        aIds[x] === bIds[y]
          ? 1 + table[k + width + 1]
          : Math.max(table[k + 1], table[k + width])
    }
  }
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) same()
    else if (j === n || (i < m && table[at(i + 1, j)] >= table[at(i, j + 1)])) {
      rows.push({ text: a[i], old: ++i, next: 0, mark: '-' })
    } else {
      rows.push({ text: b[j], old: 0, next: ++j, mark: '+' })
    }
  }
  while (i < a.length) same()
  return rows
}
