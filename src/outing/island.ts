// The same anchor points position the painted landmarks and their hit targets.
export const sites = [
  { id: 'hike', name: '松林爬山', x: 0.194, y: 0.28 },
  { id: 'camp', name: '星野露营', x: 0.493, y: 0.252 },
  { id: 'lake', name: '湖边钓鱼', x: 0.796, y: 0.28 },
  { id: 'cabin', name: '伙伴小屋', x: 0.19, y: 0.762 },
  { id: 'beach', name: '沙滩赶海', x: 0.505, y: 0.752 },
  { id: 'skip', name: '落日水漂', x: 0.81, y: 0.748 },
] as const

export function paintIsland(canvas: HTMLCanvasElement, snowy: boolean) {
  const ctx = canvas.getContext('2d')!
  const w = canvas.width,
    h = canvas.height
  let seed = 298
  const random = (max: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * max)
  const ink = '#343548'
  function rect(color: string, x: number, y: number, a: number, b: number) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b))
  }
  function blob(c: string, x: number, y: number, rx: number, ry: number) {
    for (let i = -ry; i <= ry; i++) {
      const dx = Math.round(rx * Math.sqrt(1 - (i * i) / (ry + 0.35) ** 2))
      rect(c, x - dx, y + i, 2 * dx + 1, 1)
    }
  }
  const anchors = sites.map((site) => [
    Math.round(w * site.x),
    Math.round(h * site.y),
  ])
  // Draw contours from the union of the hills and sandy coves.
  const land = (x: number, y: number) => {
    let d = Math.hypot((x / w - 0.42) / 0.366, (y / h - 0.53) / 0.384)
    for (const [i, [ox, oy]] of anchors.entries()) {
      const ax = i === 5 ? 0.13 : i === 3 ? 0.17 : 0.188
      d = Math.min(d, Math.hypot((x - ox) / (w * ax), (y - oy) / (h * 0.227)))
    }
    const channel =
      1.53 - Math.hypot((x / w - 0.677) / 0.123, (y / h - 0.94) / 0.35)
    return (
      Math.max(d, channel) +
      0.032 * Math.sin(x * 0.29) +
      0.046 * Math.cos(y * 0.25) +
      0.032 * Math.sin((x + y) * 0.15)
    )
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = land(x, y),
        mid = x / w,
        top = y / h
      const c =
        d > 1.17
          ? '#279ccc'
          : d > 1.09
            ? '#38b9d8'
            : d > 1.035
              ? '#66d8df'
              : d > 1
                ? '#e4ffea'
                : d > 0.965
                  ? '#cc874a'
                  : d > 0.885
                    ? '#ffcf77'
                    : d > 0.8 || (mid > 0.358 && top > 0.628)
                      ? '#fff0a3'
                      : d > 0.75
                        ? '#799d44'
                        : snowy
                          ? '#d9f4f4'
                          : '#9bd556'
      rect(c, x, y, 1, 1)
    }
  for (let i = 0; i < (w * h) / 43; i++) {
    const x = random(w),
      y = random(h),
      d = land(x, y)
    if (d > 1.06)
      rect(['#c5f9ff', '#71e1ed', '#248cc8'][random(3)], x, y, 1 + random(6), 1)
    if (d < 0.76 && (x / w < 0.35 || y / h < 0.6))
      rect(
        snowy ? '#faffff' : ['#bfea67', '#75c659', '#f7ffa5'][random(3)],
        x,
        y,
        1 + random(3),
        1,
      )
  }
  const path = (points: number[][]) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [x, y] = points[i]
      const n = Math.ceil(Math.hypot(x - a, y - b))
      for (let j = 0; j < n; j++) {
        const px = a + ((x - a) * j) / n,
          py = b + ((y - b) * j) / n
        blob('#de9e56', px, py, 4, 3)
        blob('#ffe690', px, py - 1, 4, 3)
        if (j % 6 === 0) rect('#cf8d51', px, py + 1, 2, 1)
      }
    }
  }
  const hub = [w * 0.393, h * 0.524]
  path([
    anchors[0],
    [0.21 * w, 0.43 * h],
    hub,
    [0.41 * w, 0.32 * h],
    anchors[1],
  ])
  path([
    anchors[3],
    [0.288 * w, 0.686 * h],
    hub,
    [w * 0.58, h * 0.5],
    [w * 0.67, h * 0.31],
    anchors[2],
  ])
  path([hub, anchors[4]])
  // Small inlet with a pier and a footbridge.
  const [lx, ly] = anchors[2]
  const pond = (c: string, deep: number) => {
    blob(
      c,
      lx - 4,
      ly - 2,
      Math.round(w * 0.135) - deep,
      Math.round(h * 0.124) - deep,
    )
    blob(c, lx - 16, ly + 9, Math.round(w * 0.088) - deep, 12 - deep)
  }
  pond('#5d8a4c', 0)
  pond('#ebffe3', 2)
  pond('#48cdda', 3)
  pond('#209ac4', 5)
  for (let i = 0; i < 22; i++)
    rect('#acf4f0', lx - 20 + random(30), ly - 11 + random(21), 5, 1)
  for (let i = 0; i < 7; i++) {
    rect('#574538', lx + 6 + i * 4, ly - 4, 4, 11)
    rect('#bf6942', lx + 6 + i * 4, ly - 4, 3, 8)
    rect('#ffc269', lx + 6 + i * 4, ly - 4, 3, 4)
  }
  for (const dy of [-7, 1]) {
    rect(ink, lx + 5, ly + dy, 4, 8)
    rect('#f1a84f', lx + 6, ly + dy, 2, 6)
  }
  function pine(x: number, y: number, s: number) {
    blob('#579450', x, y, s + 1, 2)
    rect('#493844', x - 1, y - 9, 3, 10)
    rect('#bc6a3c', x - 1, y - 5, 1, 5)
    for (let i = 0; i < 3; i++) {
      const base = y - 3 - i * (s - 1)
      for (let j = 0; j <= s + 1; j++) {
        const r = Math.max(0, Math.floor((s + 1 - j) * (1 - i * 0.12)))
        rect('#164e4b', x - r, base - j, 2 * r + 1, 1)
        if (j >= 2) {
          rect('#228058', x - r, base - j, r * 2, 1)
          rect(
            snowy ? '#f2ffff' : i === 2 ? '#bce671' : '#6dc64e',
            x - r,
            base - j,
            r + 1,
            1,
          )
        }
      }
    }
  }
  const trees: number[][] = []
  for (let i = 0; i < 200; i++) {
    const x = random(w),
      y = random(h)
    if (land(x, y) > 0.72 || (x > w * 0.34 && y > h * 0.59) || y < 17) continue
    if (
      anchors.some(
        ([a, b], n) =>
          Math.abs(x - a) < (n === 2 ? 40 : 18) && Math.abs(y - b) < 24,
      )
    )
      continue
    if (Math.hypot(x - hub[0], y - hub[1]) < 20 || Math.abs(y / h - 0.5) < 0.05)
      continue
    if (trees.some(([a, b]) => Math.hypot(x - a, y - b) < 8)) continue
    trees.push([x, y])
  }
  trees
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y]) => pine(x, y, 3 + random(4)))
  function peak(x: number, y: number, size: number) {
    for (let i = 0; i <= size; i++) {
      const r = Math.round(i * 0.75),
        z = y - size + i
      rect(ink, x - r, z, 2 * r + 1, 1)
      if (!r) continue
      rect('#5c75a1', x - r + 1, z, 2 * r - 1, 1)
      rect('#a6b0c0', x - r + 1, z, r + Math.floor(i * 0.19), 1)
      if (i < size * 0.33) rect('#f9ffed', x - r + 1, z, 2 * r - 1, 1)
      if (i >= size * 0.3 && i < size * 0.57) {
        const t = Math.floor(i - size * 0.3)
        rect('#f8ffff', x - r + 1, z, Math.max(1, r - t * 2), 1)
        rect('#c3e6ee', x + 2, z, Math.max(1, 6 - t), 1)
      }
    }
  }
  const [mx, my] = anchors[0]
  peak(mx + 15, my + 1, 26)
  peak(mx - 13, my + 2, 29)
  peak(mx, my, 38)
  for (const i of [-23, -14, 5, 14, 24]) pine(mx + i, my + 4, 3 + random(3))
  rect(ink, mx, my - 44, 1, 10)
  rect('#c63535', mx + 1, my - 44, 9, 5)
  rect('#ff7553', mx + 1, my - 44, 9, 2)
  const [cx, cy] = anchors[1]
  pine(cx - 21, cy, 7)
  pine(cx + 17, cy - 5, 6)
  blob('#cc8849', cx, cy, 26, 6)
  blob('#fdd484', cx, cy - 1, 23, 5)
  for (let i = 0; i <= 21; i++) {
    const r = Math.floor(i * 0.74)
    rect(ink, cx - 7 - r, cy - 23 + i, r * 2 + 15, 2)
    rect('#d87538', cx - 6 - r, cy - 23 + i, r * 2 + 13, 1)
    rect('#ffcc59', cx - 6 - r, cy - 23 + i, r * 2, 1)
    if (i > 7)
      rect(
        '#573e48',
        cx - 6 - Math.round((i - 7) * 0.53),
        cy - 23 + i,
        i - 7,
        1,
      )
  }
  rect(ink, cx + 11, cy - 1, 10, 3)
  rect('#f25e35', cx + 12, cy - 7, 8, 7)
  rect('#ffa32b', cx + 14, cy - 12, 4, 10)
  rect('#fff276', cx + 15, cy - 5, 3, 6)
  const [hx, hy] = anchors[3]
  pine(hx + 22, hy, 7)
  blob('#50894c', hx, hy, 24, 5)
  rect(ink, hx - 16, hy - 19, 32, 20)
  rect('#ffd28b', hx - 14, hy - 16, 28, 15)
  rect(ink, hx + 7, hy - 31, 7, 12)
  rect('#bf5737', hx + 8, hy - 30, 4, 11)
  for (let i = 0; i < 16; i++) {
    const r = 4 + i
    rect(ink, hx - r, hy - 32 + i, r * 2 + 1, 2)
    rect(i % 3 ? '#ea5333' : '#b6372f', hx - r + 2, hy - 32 + i, r * 2 - 3, 1)
    rect(snowy ? '#fff' : '#ffb355', hx - r + 1, hy - 32 + i, 3, 1)
  }
  rect(ink, hx - 12, hy - 14, 9, 14)
  rect('#a65933', hx - 10, hy - 12, 5, 11)
  rect('#ffef78', hx - 7, hy - 6, 1, 1)
  rect(ink, hx + 1, hy - 13, 11, 9)
  rect('#ff9d38', hx + 2, hy - 12, 9, 7)
  rect('#fff487', hx + 2, hy - 12, 4, 6)
  rect('#fff487', hx + 7, hy - 12, 4, 6)
  for (let i = 0; i < 4; i++) {
    rect('#77482e', hx - 28 + i * 4, hy - 5, 2, 6)
    rect('#ffefa7', hx - 28 + i * 4, hy - 4, 2, 3)
  }
  const [bx, by] = anchors[4]
  function palm(x: number, y: number, dir: number) {
    for (let i = 0; i < 23; i++) {
      const dx = Math.round(4 * Math.sin(i / 9)) * dir
      rect(ink, x + dx - 1, y - i, 5, 1)
      rect(i % 4 ? '#e89943' : '#a86031', x + dx, y - i, 3, 1)
    }
    for (const [a, b] of [
      [15, 0],
      [-13, 3],
      [-8, -5],
      [6, -8],
      [9, 9],
      [-8, 10],
    ]) {
      for (let i = 1; i <= 12; i++) {
        const tx = x + dir * 3 + Math.round((i / 12) * a),
          ty = y - 22 + Math.round((i / 12) * b - 4 * Math.sin(i / 4))
        rect('#136047', tx - 2, ty, 5, 5)
        rect(i > 7 ? '#90cf3a' : '#2fac40', tx - 2, ty, 5, 3)
      }
    }
  }
  palm(bx - 19, by, 1)
  palm(bx + 20, by - 7, -1)
  for (let i = 0; i < 10; i++) {
    const dx = Math.round(Math.sqrt(100 - i * i))
    rect(ink, bx - dx, by - 10 - i, dx * 2 + 1, 2)
    rect('#f75844', bx - dx + 1, by - 9 - i, dx * 2 - 1, 1)
    rect('#fff3c9', bx - Math.round(dx / 3), by - 9 - i, dx * 0.66, 1)
  }
  rect('#7e4c40', bx, by - 8, 2, 10)
  const [sx, sy] = anchors[5]
  blob('#745367', sx, sy, 19, 6)
  blob('#edab65', sx, sy - 2, 15, 4)
  rect(ink, sx - 8, sy - 26, 17, 26)
  for (let i = 0; i < 4; i++)
    rect(i % 2 ? '#f75b47' : '#fff5cd', sx - 6, sy - 6 - i * 6, 13, 6)
  rect(ink, sx - 9, sy - 37, 19, 13)
  rect('#ffcb5a', sx - 6, sy - 35, 13, 7)
  rect('#fff4ab', sx - 3, sy - 35, 5, 6)
  for (let i = 0; i < 7; i++)
    rect(i < 6 ? '#bb4638' : ink, sx - i - 2, sy - 43 + i, 5 + i * 2, 1)
  rect(ink, sx - 2, sy - 8, 5, 8)
  const boatX = Math.round(w * 0.678),
    boatY = Math.round(h * 0.933)
  rect('#76422e', boatX - 8, boatY, 17, 3)
  rect(ink, boatX - 6, boatY + 3, 13, 1)
  rect('#42273b', boatX, boatY - 15, 1, 16)
  for (let i = 0; i < 12; i++)
    rect('#fff5d5', boatX + 1, boatY - 14 + i, 1 + Math.floor(i * 0.6), 1)
}
