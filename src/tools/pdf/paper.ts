import { dimensions, inspect, read } from '../../studio/compress/image'

export type Photo = {
  file: File
  preview: HTMLCanvasElement
  thumb: string
}
export type Letter = { title: string; body: string; author: string }
type Row = { text: string; y: number; kind: keyof Letter }
type Page = {
  rows: Row[]
  wide: boolean
  letter: boolean
  photo?: Photo
  frame?: number[]
}
const font = {
  title: 'bold 25px "STKaiti","KaiTi","SimSun",serif',
  body: '15px "PingFang SC","Microsoft YaHei",sans-serif',
  author: '600 15px "PingFang SC","Microsoft YaHei",sans-serif',
}
const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity: 'grapheme' })
    : undefined

// Keep only a lightweight preview between edits. Decode originals one at a time for export.
export async function thumbnail(file: File): Promise<Photo> {
  await inspect(file)
  const src = read(file)
  try {
    await src.loaded
    const preview = document.createElement('canvas')
    ;[preview.width, preview.height] = dimensions(src.image, 780)
    const c = preview.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.fillStyle = 'white'
    c.fillRect(0, 0, preview.width, preview.height)
    c.drawImage(src.image, 0, 0, preview.width, preview.height)
    const tiny = document.createElement('canvas')
    ;[tiny.width, tiny.height] = dimensions(src.image, 112)
    tiny.getContext('2d')!.drawImage(preview, 0, 0, tiny.width, tiny.height)
    return { file, preview, thumb: tiny.toDataURL('image/jpeg') }
  } finally {
    src.close()
  }
}

function wrap(c: CanvasRenderingContext2D, text: string, kind: keyof Letter) {
  c.font = font[kind]
  const width = kind === 'author' ? 448 : 475
  const widths = new Map<string, number>()
  const lines: string[] = []
  for (const paragraph of text.trim().replace(/\r\n?/g, '\n').split('\n')) {
    if (!paragraph.trim()) {
      lines.push('')
      continue
    }
    const chars = segmenter
      ? Array.from(segmenter.segment(paragraph), (v) => v.segment)
      : Array.from(paragraph)
    let start = 0
    while (start < chars.length) {
      let end = start,
        used = 0
      while (end < chars.length) {
        const ch = chars[end]
        if (!widths.has(ch)) widths.set(ch, c.measureText(ch).width)
        used += widths.get(ch)!
        if (used > width) break
        end++
      }
      if (end < chars.length) {
        if (/^\w/.test(chars[end])) {
          let i = end
          while (i > start && /^\w/.test(chars[i - 1])) i--
          if (i > start) end = i
        }
        const edge = end
        while (
          edge - end < 2 &&
          end > start + 1 &&
          (/^[，。、！；？：）》】」”’.,?!:;)]/.test(chars[end]) ||
            /^[（《【「“(]/.test(chars[end - 1]))
        )
          end--
      }
      end = Math.max(start + 1, end)
      lines.push(chars.slice(start, end).join('').trimEnd())
      start = end
      while (chars[start] === ' ') start++
    }
  }
  return lines
}

function fit(photo: Photo, x: number, y: number, w: number, h: number) {
  const { width, height } = photo.preview
  const scale = Math.min(w / width, h / height)
  return [
    x + (w - width * scale) / 2,
    y + (h - height * scale) / 2,
    width * scale,
    height * scale,
  ]
}

export function paginate(letter: Letter | null, photos: Photo[]) {
  const pages: Page[] = []
  if (letter) {
    if (
      letter.body.length > 12000 ||
      letter.title.length > 80 ||
      letter.author.length > 60
    )
      throw new Error('请缩短内容，标题最多 80 字符，正文 12000，署名 60。')
    const metric = document.createElement('canvas').getContext('2d')!
    const next = () => {
      if (pages.length >= 50) throw new Error('信笺超过 50 页，请分次制作。')
      const page: Page = { rows: [], letter: true, wide: false }
      pages.push(page)
      return page
    }
    let page = next(),
      y = 88
    if (letter.title.trim()) {
      const titleLines = wrap(metric, letter.title, 'title')
      if (titleLines.length > 7)
        throw new Error('标题超过七行，请缩短后再导出。')
      for (const text of titleLines) {
        page.rows.push({ text, y, kind: 'title' })
        y += 34
      }
      y += 8
    }
    if (photos[0]) {
      const photo = photos[0]
      const height = Math.min(
        232,
        (475 * photo.preview.height) / photo.preview.width,
      )
      page.photo = photo
      page.frame = fit(photo, 60, y - 8, 475, height)
      y += height + 27
    }
    if (letter.body.trim()) {
      for (const text of wrap(metric, letter.body, 'body')) {
        if (y > 748) {
          page = next()
          y = 88
        }
        page.rows.push({ text, y, kind: 'body' })
        y += 27
      }
    }
    if (letter.author.trim()) {
      const lines = wrap(metric, letter.author, 'author')
      y += 16
      if (y + 25 * (lines.length - 1) > 750) {
        // Keep the signature with the last lines instead of giving it an empty page.
        const tail = page.rows.splice(-2)
        page = next()
        y = 88
        for (const row of tail) {
          page.rows.push({ ...row, y })
          y += 27
        }
        y += 16
      }
      lines.forEach((text, i) =>
        page.rows.push({
          text: (i ? '' : '— ') + text,
          y: y + 25 * i,
          kind: 'author',
        }),
      )
    }
  }
  for (const photo of photos.slice(letter ? 1 : 0)) {
    const wide = photo.preview.width > photo.preview.height
    const frame = fit(photo, 24, 24, wide ? 794 : 547, wide ? 547 : 794)
    pages.push({ rows: [], wide, photo, frame, letter: false })
  }
  return pages
}

function stationery(c: CanvasRenderingContext2D, page: number) {
  c.fillStyle = '#fffcf3'
  c.fillRect(0, 0, 595, 842)
  c.fillStyle = '#aecab9'
  c.fillRect(60, 49, 475, 1.3)
  c.fillRect(60, 778, 475, 1.3)
  c.fillStyle = '#fffcf3'
  c.fillRect(270, 32, 55, 33)
  c.fillStyle = '#376153'
  c.fillRect(281, 38, 33, 23)
  c.fillStyle = '#f9c199'
  c.fillRect(283, 40, 29, 19)
  for (let i = 0; i < 5; i++) {
    c.fillStyle = '#925043'
    c.fillRect(283 + i * 3, 40 + i * 2, 3, 2)
    c.fillRect(309 - i * 3, 40 + i * 2, 3, 2)
  }
  c.fillStyle = '#b44d44'
  c.fill(new Path2D('M293 47h3v2h3v-2h3v5h-2v2h-5v-2h-2Z'))
  c.fillStyle = '#58776d'
  c.font = '600 13px Consolas, monospace'
  c.textAlign = 'center'
  c.fillText('·  ' + String(page + 1).padStart(2, '0') + '  ·', 297, 804)
  for (const [x, h, color] of [
    [478, 21, '#ef9067'],
    [505, 30, '#f2bd61'],
    [528, 15, '#ed9378'],
  ] as const) {
    c.fillStyle = '#639b79'
    c.fillRect(x - 1, 779 - h, 3, h)
    c.fillRect(x - 7, 774, 6, 3)
    c.fillRect(x - 10, 771, 6, 3)
    c.fillRect(x + 1, 771, 6, 3)
    c.fillRect(x + 4, 768, 6, 3)
    c.fillStyle = color
    c.fillRect(x - 3, 772 - h, 7, 14)
    c.fillRect(x - 7, 776 - h, 15, 6)
    c.fillStyle = '#fff4c2'
    c.fillRect(x - 2, 777 - h, 5, 4)
  }
}

export function paint(
  canvas: HTMLCanvasElement,
  page: Page,
  index: number,
  original?: HTMLImageElement,
  scale = 1,
) {
  canvas.width = (page.wide ? 842 : 595) * scale
  canvas.height = (page.wide ? 595 : 842) * scale
  const c = canvas.getContext('2d')!
  c.scale(scale, scale)
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, 842, 842)
  c.textBaseline = 'middle'
  if (page.letter) stationery(c, index)
  if (page.frame && page.photo) {
    const [x, y, w, h] = page.frame
    c.fillStyle = 'white'
    c.fillRect(x, y, w, h)
    c.imageSmoothingQuality = 'high'
    c.drawImage(original ?? page.photo.preview, x, y, w, h)
  }
  for (const { text, kind, y } of page.rows) {
    c.font = font[kind]
    c.textAlign =
      kind === 'title' ? 'center' : kind === 'author' ? 'right' : 'left'
    c.fillStyle = kind === 'body' ? '#32464b' : '#276452'
    c.fillText(
      text,
      kind === 'title' ? 297.5 : kind === 'author' ? 535 : 60,
      y,
      475,
    )
    if (kind === 'body') {
      c.fillStyle = '#d5dfd4'
      c.fillRect(60, y + 13, 475, 0.7)
    }
  }
}

export async function makePdf(
  pages: Page[],
  progress: (n: number) => void,
  signal: AbortSignal,
) {
  const { PDFDocument, PageSizes } = await import('pdf-lib')
  const pdf = await PDFDocument.create()
  const sheet = document.createElement('canvas')
  const [short, long] = PageSizes.A4
  try {
    for (const [i, page] of pages.entries()) {
      signal.throwIfAborted()
      progress(i + 1)
      const source = page.photo ? read(page.photo.file) : undefined
      try {
        if (source) await source.loaded
        paint(sheet, page, i, source?.image, 3)
      } finally {
        source?.close()
      }
      const jpeg = await new Promise<Blob | null>((resolve) =>
        sheet.toBlob(resolve, 'image/jpeg', 0.95),
      )
      if (!jpeg) throw new Error('页面生成失败，试试减少图片数量。')
      const image = await pdf.embedJpg(await jpeg.arrayBuffer())
      const out = pdf.addPage(page.wide ? [long, short] : [short, long])
      out.drawImage(image, out.getSize())
    }
    signal.throwIfAborted()
    const bytes = await pdf.save()
    return new Blob([bytes as Uint8Array<ArrayBuffer>], {
      type: 'application/pdf',
    })
  } finally {
    sheet.width = sheet.height = 0
  }
}
