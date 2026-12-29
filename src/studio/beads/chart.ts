import type { Pattern } from './pattern'

type Context = CanvasRenderingContext2D
const navy = '#243956'

function text(
  ctx: Context,
  label: string | number,
  x: number,
  y: number,
  size: number,
  color = navy,
  align: CanvasTextAlign = 'center',
) {
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.font = `600 ${Math.round(size)}px Arial, "Microsoft YaHei", sans-serif`
  ctx.fillStyle = color
  ctx.fillText(String(label), x, y)
}

function draw(
  ctx: Context,
  pat: Pattern,
  x: number,
  y: number,
  s: number,
  chart: boolean,
  focus = -1,
) {
  const { cols, rows, colors, cells } = pat
  cells.forEach((value, i) => {
    if (value < 0) return
    const px = x + (i % cols) * s,
      py = y + Math.floor(i / cols) * s
    const { hex, ink } = colors[value]
    const dim = focus >= 0 && focus !== value
    ctx.fillStyle = dim ? '#e7ebf0' : hex
    if (chart) {
      ctx.fillRect(px, py, s, s)
      if (!dim) text(ctx, value + 1, px + s / 2, py + s * 0.53, s * 0.49, ink)
    } else {
      ctx.beginPath()
      ctx.arc(px + s / 2, py + s / 2, s * 0.485, 0, Math.PI * 2)
      ctx.arc(px + s / 2, py + s / 2, s * 0.15, 0, Math.PI * 2, true)
      ctx.fill()
      ctx.strokeStyle = '#23335945'
      ctx.lineWidth = s * 0.027
      ctx.stroke()
    }
  })
  if (!chart) return
  const w = cols * s,
    h = rows * s
  for (let i = 0; i <= Math.max(cols, rows); i++) {
    const major = i % 5 === 0
    const thickness = Math.max(1, Math.round(s * (major ? 0.066 : 0.025)))
    ctx.fillStyle = major ? '#344661b0' : '#52658477'
    if (i <= cols)
      ctx.fillRect(x + i * s - Math.floor(thickness / 2), y, thickness, h)
    if (i <= rows)
      ctx.fillRect(x, y + i * s - Math.floor(thickness / 2), w, thickness)
    if (!i) continue
    const color = major ? navy : '#5d708a'
    if (i <= cols)
      for (const edge of [y - s * 0.6, y + h + s * 0.6])
        text(ctx, i, x + (i - 0.5) * s, edge, s * 0.44, color)
    if (i <= rows)
      for (const edge of [x - s * 0.65, x + w + s * 0.65])
        text(ctx, i, edge, y + (i - 0.5) * s, s * 0.44, color)
  }
  ctx.strokeStyle = navy
  ctx.lineWidth = Math.max(1, Math.round(s * 0.055))
  ctx.strokeRect(x, y, w, h)
}

export function preview(
  canvas: HTMLCanvasElement,
  p: Pattern,
  chart: boolean,
  focus: number,
) {
  const size = 36,
    pad = chart ? size : 0
  canvas.width = p.cols * size + pad * 2
  canvas.height = p.rows * size + pad * 2
  draw(canvas.getContext('2d')!, p, pad, pad, size, chart, focus)
}

function printPage(p: Pattern) {
  const out = document.createElement('canvas')
  const wide = p.cols > p.rows * 1.35
  const w = (out.width = wide ? 3508 : 2480)
  const h = (out.height = wide ? 2480 : 3508)
  const ctx = out.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, w, h)
  const margin = 120
  const columns = wide ? 6 : 4,
    rows = Math.ceil(p.colors.length / columns)
  const table = h - margin - rows * 98
  const width = w - margin * 2
  const gridHeight = table - 420
  const size = Math.floor(
    Math.min(width / (p.cols + 2), gridHeight / (p.rows + 2)),
  )
  text(ctx, '拼豆图纸', margin, 158, 76, navy, 'left')
  text(
    ctx,
    `${p.cols} 列 × ${p.rows} 行    /    ${p.colors.length} 色    /    共 ${p.total} 颗`,
    w - margin,
    166,
    48,
    navy,
    'right',
  )
  ctx.fillStyle = navy
  ctx.fillRect(margin, 230, width, 5)
  draw(
    ctx,
    p,
    Math.round((w - size * p.cols) / 2),
    Math.round(265 + (gridHeight - size * p.rows) / 2),
    size,
    true,
  )
  ctx.fillStyle = navy
  ctx.fillRect(margin, table - 126, width, 4)
  text(ctx, '色卡与用量', margin, table - 60, 48, navy, 'left')
  text(
    ctx,
    '格内数字对应本页色卡，空格不放豆。色值仅供配色参考。',
    w - margin,
    table - 60,
    35,
    navy,
    'right',
  )
  const step = Math.floor(width / columns)
  p.colors.forEach(({ hex, ink, count }, i) => {
    const x = margin + (i % columns) * step,
      y = table + Math.floor(i / columns) * 98
    ctx.fillStyle = hex
    ctx.fillRect(x, y, 78, 78)
    ctx.lineWidth = 2
    ctx.strokeStyle = '#344661'
    ctx.strokeRect(x, y, 78, 78)
    text(ctx, i + 1, x + 39, y + 40, 40, ink)
    text(ctx, hex, x + 104, y + 40, 41, navy, 'left')
    text(ctx, `${count} 颗`, x + step - 40, y + 40, 37, navy, 'right')
  })
  return out
}

export async function makePNG(p: Pattern) {
  const png = await new Promise<Blob>((resolve, reject) => {
    printPage(p).toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))),
      'image/png',
    )
  })
  // PNG pHYs chunk with 11811 pixels/metre (300 dpi), including its CRC.
  // Replace the canvas default resolution without touching compressed pixels.
  const density = new Uint8Array([
    0, 0, 0, 9, 112, 72, 89, 115, 0, 0, 46, 35, 0, 0, 46, 35, 1, 120, 165, 63,
    118,
  ])
  const header = new DataView(await png.arrayBuffer())
  let start = 33 // signature and IHDR
  let end = start
  while (end + 12 <= header.byteLength) {
    const type = header.getUint32(end + 4)
    if (type === 0x49444154) break // IDAT
    if (type === 0x70485973) {
      start = end
      end += header.getUint32(end) + 12
      break
    }
    end += header.getUint32(end) + 12
    start = end
  }
  return new Blob([png.slice(0, start), density, png.slice(end)], {
    type: 'image/png',
  })
}
