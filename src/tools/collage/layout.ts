let id = 0
export interface Photo {
  id: number
  name: string
  image: HTMLCanvasElement
  thumb: string
}

function bitmap(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

export function photo(source: HTMLImageElement, name: string): Photo {
  const w = source.naturalWidth,
    h = source.naturalHeight
  const factor = Math.min(
    1,
    2400 / Math.max(w, h),
    Math.sqrt(2000000 / (w * h)),
  )
  const image = bitmap(w * factor, h * factor)
  const ctx = image.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, image.width, image.height)
  const thumb = bitmap(92, 72)
  const scale = Math.max(92 / w, 72 / h)
  thumb
    .getContext('2d')!
    .drawImage(
      image,
      (92 - w * scale) / 2,
      (72 - h * scale) / 2,
      w * scale,
      h * scale,
    )
  return { id: ++id, name, image, thumb: thumb.toDataURL() }
}

// Coordinates are in thousandths of the short axis.
export function plan(
  items: Photo[],
  mode: number,
  gap: number,
  color: string,
  title: string,
  stamp: boolean,
  crop: boolean,
) {
  if (!items.length) return
  let width = 1000,
    height = 1000,
    offset = gap
  const span = 1000 - 2 * gap
  const columns = Math.min(mode, items.length)
  let rowX = gap,
    rowHeight = 0
  const boxes = items.map(({ image }, i) => {
    const ratio = image.width / image.height
    if (mode < 2) {
      const w = mode === 0 ? span : span * ratio
      const h = mode === 0 ? span / ratio : span
      const x = mode === 0 ? gap : offset,
        y = mode === 0 ? offset : gap
      offset += (mode === 0 ? h : w) + gap
      if (mode === 0) height = offset
      else width = offset
      return { image, x, y, w, h }
    }
    const w = (span - (columns - 1) * gap) / columns,
      h = w * 0.75
    const row = Math.floor(i / columns)
    const start = row * columns
    const count = Math.min(items.length - start, columns)
    if (!crop) {
      // Share a baseline but fit the original frame, even in a mixed album.
      if (i === start) {
        const ratios = items
          .slice(start, start + count)
          .reduce((sum, p) => sum + p.image.width / p.image.height, 0)
        rowHeight = (w * count) / ratios
        rowX = gap + ((columns - count) * (w + gap)) / 2
      }
      const box = {
        image,
        x: rowX,
        y: offset,
        w: rowHeight * ratio,
        h: rowHeight,
      }
      rowX += box.w + gap
      if (i + 1 === start + count) {
        offset += rowHeight + gap
        height = offset
      }
      return box
    }
    const x = gap + (i - start + (columns - count) / 2) * (w + gap)
    const y = gap + row * (h + gap)
    height = y + h + gap

    return { image, x, y, w, h }
  })
  const footer = title || stamp ? Math.min(width, 1200) * 0.108 : 0
  height += footer
  const scale = Math.min(
    2.16,
    8192 / Math.max(width, height),
    Math.sqrt(12000000 / (width * height)),
  )
  return {
    boxes,
    color,
    title,
    stamp,
    footer,
    w: width,
    h: height,
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}
type Sheet = NonNullable<ReturnType<typeof plan>>

function inscription(ctx: CanvasRenderingContext2D, s: Sheet) {
  const { w, h, color, title, footer: f } = s
  const [red, green, blue] = color
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16))
  const dark = red * 0.299 + green * 0.587 + blue * 0.114 < 145
  const y = h - f * 0.55
  if (title) {
    ctx.fillStyle = dark ? '#ffffff' : '#342e3c'
    ctx.font = 'bold ' + f * 0.46 + 'px "Microsoft YaHei",sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, w / 2, y, w - f * (s.stamp ? 2.45 : 0.6))
  }
  if (!s.stamp) return
  ctx.translate(title ? w - f * 0.64 : w / 2, y)
  ctx.rotate(-0.16)
  ctx.scale(f / 24, f / 24)
  ctx.strokeStyle = ctx.fillStyle = dark ? '#ffdab6' : '#c44c4c'
  ctx.lineWidth = 0.85
  for (const radius of [10.5, 8.5]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.stroke()
  }
  const heart = [6, 10, 12, 12, 10, 8, 6, 4, 2]
  heart.forEach((v, i) => {
    if (i === 0) {
      ctx.fillRect(-4, -4, 3, 1)
      ctx.fillRect(1, -4, 3, 1)
    } else if (i === 1) {
      ctx.fillRect(-5, -3, 4, 1)
      ctx.fillRect(1, -3, 4, 1)
    } else ctx.fillRect(-v / 2, i - 4, v, 1)
  })
}

export function paint(canvas: HTMLCanvasElement, s: Sheet, preview = false) {
  const scale = preview ? Math.min(1, 970 / s.width, 3900 / s.height) : 1
  canvas.width = Math.max(1, Math.round(s.width * scale))
  canvas.height = Math.max(1, Math.round(s.height * scale))
  const c = canvas.getContext('2d')!
  const sx = canvas.width / s.w,
    sy = canvas.height / s.h
  c.fillStyle = s.color
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.imageSmoothingQuality = 'high'
  for (const { image, x, y, w, h } of s.boxes) {
    const ratio = Math.max(w / image.width, h / image.height)
    const sw = w / ratio,
      sh = h / ratio
    const left = Math.round(x * sx),
      top = Math.round(y * sy)
    c.drawImage(
      image,
      (image.width - sw) / 2,
      (image.height - sh) / 2,
      sw,
      sh,
      left,
      top,
      Math.max(1, Math.round((x + w) * sx) - left),
      Math.max(1, Math.round((y + h) * sy) - top),
    )
  }
  c.scale(sx, sy)
  if (s.footer) inscription(c, s)
}
export async function save(s: Sheet) {
  const out = bitmap(1, 1)
  try {
    paint(out, s)
    const blob = await new Promise<Blob | null>((resolve) =>
      out.toBlob(resolve, 'image/png'),
    )
    if (!blob) throw Error()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = '照片拼贴.png'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  } finally {
    out.width = out.height = 0
  }
}
