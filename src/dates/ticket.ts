import { details, themes, type Entry } from './state'

// Draw a single high-resolution original for both the preview and the PNG.
export function draw(canvas: HTMLCanvasElement, today: string, item?: Entry) {
  const width = item ? 640 : 260
  const height = item ? 318 : 160
  canvas.width = width * 3
  canvas.height = height * 3
  const ctx = canvas.getContext('2d')!
  ctx.scale(3, 3)
  const theme = themes[item?.color ?? 0]
  const brown = '#483440'
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function panel(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string,
    stroke = brown,
  ) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = stroke
    ctx.lineWidth = 3
    ctx.stroke()
  }
  function words(
    s: string,
    x: number,
    y: number,
    size: number,
    color = brown,
    bold = true,
  ) {
    ctx.fillStyle = color
    ctx.font =
      (bold ? 'bold ' : '') +
      size +
      'px "Segoe UI","Microsoft YaHei",sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(s, x, y)
  }
  function sparkle(x: number, y: number, s: number, accent: string) {
    rect(x - s, y - 3 * s, s * 2, s * 6, accent)
    rect(x - 3 * s, y - s, s * 6, s * 2, accent)
    rect(x - s, y - s, 2 * s, 2 * s, '#fff9c6')
  }
  function calendar(x: number, y: number, scale: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    rect(-65, 58, 130, 6, '#7c3b442a')
    rect(-50, 64, 100, 4, '#7c3b4418')
    panel(-61, -47, 122, 105, 10, '#ffc586')
    panel(-61, -52, 122, 103, 10, '#fffdf4')
    panel(-61, -52, 122, 33, 8, theme.accent)
    rect(-60, -29, 120, 10, theme.accent)
    rect(-60, -20, 120, 3, brown)
    rect(-53, -46, 106, 4, '#ffffff70')
    for (const pos of [-37, 0, 37]) {
      rect(pos - 8, -43, 16, 10, theme.ink)
      panel(pos - 5, -63, 10, 26, 4, '#ffecaa')
    }
    const shape = [
      '..###...###..',
      '.#ppp#.#ppp#.',
      '#pwwpp#ppppp#',
      '#pwppppppppp#',
      '#pppppppppps#',
      '.#pppppppps#.',
      '..#pppppps#..',
      '...#pppps#...',
      '....#pps#....',
      '.....#s#.....',
      '......#......',
    ]
    shape.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i]
        if (ch === '.') continue
        rect(
          (i - 6.5) * 5,
          -10 + j * 5,
          5,
          5,
          ch === '#'
            ? brown
            : ch === 'w'
              ? '#ffede0'
              : ch === 's'
                ? theme.ink
                : theme.accent,
        )
      }
    })
    for (const side of [-1, 1]) {
      rect(side * 43 - 5, 13, 9, 5, '#ffbaa1')
      sparkle(side * 80, side * -27, 2.4, '#eba030')
      sparkle(side * 72, side * 33, 1.5, theme.ink)
    }
    ctx.restore()
  }
  if (!item) {
    sparkle(32, 40, 3, '#ec7c63')
    sparkle(234, 117, 3, '#ea9940')
    sparkle(191, 19, 1.5, '#e398a4')
    sparkle(58, 141, 1.5, '#e398a4')
    calendar(130, 79, 1.1)
    return
  }
  const { target, days, prefix } = details(item, today)
  const date = (d: string) => d.replaceAll('-', '.')
  panel(7, 11, 626, 301, 19, '#dab89e')
  panel(7, 5, 626, 301, 19, '#fffefa')
  ctx.save()
  ctx.clip()
  rect(8, 6, 194, 299, theme.paper)
  for (let i = 0; i < 16; i++) rect(i * 12, 6, 6, 7, theme.accent)
  for (let i = 0; i < 16; i++) rect(i * 12, 298, 6, 7, theme.accent)
  ctx.restore()
  for (let i = 23; i < 290; i += 13) rect(201, i, 2, 7, '#cbb5a2')
  for (const y of [5, 307]) {
    ctx.beginPath()
    ctx.arc(202, y, 12, 0, 2 * Math.PI)
    ctx.strokeStyle = brown
    ctx.stroke()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
  }
  words(item.annual ? '每 年 · 纪 念' : '纪 念 日', 104, 48, 18, theme.ink)
  calendar(104, 131, 0.94)
  words(date(item.date), 104, 227, 23)
  let x = 37
  while (x < 169) {
    const w = 2 + ((x * 7) % 5)
    rect(x, 248, w, 27, brown)
    x += w + 2 + (x % 3)
  }
  // Fit a full 32-character title on at most two lines without clipping.
  const title = [...item.title]
  const titleSize = title.length > 24 ? 21 : title.length > 18 ? 25 : 30
  const split =
    title.length > Math.floor(360 / titleSize) ? Math.ceil(title.length / 2) : 0
  if (split) words(title.slice(0, split).join(''), 417, 51, titleSize)
  words(title.slice(split).join(''), 417, split ? 83 : 69, titleSize)
  rect(244, 102, 346, 2, theme.paper)
  const label = days ? prefix + ' ' + days + ' 天' : '就是今天'
  words(label, 417, 177, days > 9999 ? 40 : 48, theme.ink)
  panel(288, 198, 258, 41, 20, theme.paper, theme.paper)
  const weekday = '日一二三四五六'[new Date(target + 'T00:00:00Z').getUTCDay()]
  words(
    (item.annual ? '本次 ' : '') + date(target) + ' · 周' + weekday,
    417,
    225,
    19,
    theme.ink,
  )
  words('记录于 ' + date(today), 417, 279, 17, '#806967', false)
  sparkle(252, 224, 1.7, theme.accent)
  sparkle(578, 212, 1.7, theme.accent)
}
