export interface Point {
  x: number
  y: number
}
interface Brush {
  tool: string
  color: string
  weight: number
  size: number
  text: string
  solid: boolean
  circle: boolean
}
interface Patch extends Point {
  data: ImageData
}
type Context = CanvasRenderingContext2D
function layer(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })!
}

// One connected region, using a bounded queue. Match the displayed pixels
// (including the photo), but change only the annotation layer.
function flood(
  pixels: ImageData,
  marks: ImageData,
  x: number,
  y: number,
  color: string,
) {
  const { width: w } = pixels
  const rgb = new Uint32Array(pixels.data.buffer)
  const ink = new Uint32Array(marks.data.buffer)
  const codes = color
    .slice(1)
    .match(/../g)!
    .map((n) => parseInt(n, 16))
  const value = new Uint32Array(new Uint8Array([...codes, 255]).buffer)[0]
  const target = rgb[y * w + x]
  if (target === value) return false
  const queue = new Uint32Array(ink.length)
  let count = 0
  function visit(i: number) {
    if (rgb[i] !== target) return
    rgb[i] = ink[i] = value
    queue[count++] = i
  }
  visit(y * w + x)
  for (let head = 0; head < count; head++) {
    const i = queue[head]
    if (i % w > 0) visit(i - 1)
    if (i % w < w - 1) visit(i + 1)
    if (i >= w) visit(i - w)
    if (i + w < ink.length) visit(i + w)
  }
  return true
}

export class Paper {
  private base: Context
  private marks: Context
  private preview: Context
  private view: Context
  private from!: Point
  private pen!: Brush
  private left = 0
  private right = 0
  private top = 0
  private bottom = 0
  private frame = 0
  past: Patch[] = []
  future: Patch[] = []

  constructor(
    canvas: HTMLCanvasElement,
    private w: number,
    private h: number,
    image?: HTMLImageElement,
  ) {
    this.base = layer(w, h)
    if (image) {
      this.base.imageSmoothingQuality = 'high'
      this.base.drawImage(image, 0, 0, w, h)
    } else {
      this.base.fillStyle = '#fff'
      this.base.fillRect(0, 0, w, h)
    }
    this.marks = layer(w, h)
    this.preview = layer(w, h)
    canvas.width = w
    canvas.height = h
    this.view = canvas.getContext('2d', { willReadFrequently: true })!
    this.render(this.marks)
  }
  private render(src: Context) {
    this.view.clearRect(0, 0, this.w, this.h)
    this.view.drawImage(this.base.canvas, 0, 0)
    this.view.drawImage(src.canvas, 0, 0)
  }
  private bounds(a: Point, r: number) {
    this.left = Math.min(this.left, a.x - r)
    this.top = Math.min(this.top, a.y - r)
    this.right = Math.max(this.right, a.x + r)
    this.bottom = Math.max(this.bottom, a.y + r)
  }
  private copy() {
    this.preview.clearRect(0, 0, this.w, this.h)
    this.preview.drawImage(this.marks.canvas, 0, 0)
  }
  begin(at: Point, pen: Brush) {
    this.from = at
    this.pen = pen
    this.left = this.w
    this.top = this.h
    this.right = this.bottom = 0
    this.copy()
    this.draw(at)
  }
  draw(at: Point) {
    const c = this.preview
    const a = this.from
    const { tool, weight, color, text, size, solid } = this.pen
    const dx = at.x - a.x,
      dy = at.y - a.y
    const free = tool === 'brush' || tool === 'eraser'
    if (!free) this.copy()
    c.save()
    c.lineWidth = weight
    c.lineJoin = c.lineCap = 'round'
    c.fillStyle = c.strokeStyle = color
    c.beginPath()
    this.bounds(a, weight + 2)
    this.bounds(at, weight + 2)
    if (tool === 'text') {
      c.font = 'bold ' + size + 'px "Microsoft YaHei",sans-serif'
      c.textBaseline = 'top'
      const width = Math.min(c.measureText(text).width, this.w)
      const x = Math.max(0, Math.min(at.x, this.w - width)),
        y = Math.max(0, Math.min(at.y, this.h - size * 1.25))
      c.fillText(text, x, y, this.w)
      this.bounds({ x, y }, size)
      this.bounds({ x: x + width, y: y + size }, size)
    } else if (tool === 'rect' || tool === 'ellipse') {
      if (tool === 'rect') c.rect(a.x, a.y, dx, dy)
      else if (this.pen.circle) {
        const radius = Math.hypot(dx, dy)
        c.arc(a.x, a.y, radius, 0, Math.PI * 2)
        this.bounds(a, radius + weight + 2)
      } else
        c.ellipse(
          a.x + dx / 2,
          a.y + dy / 2,
          Math.abs(dx / 2),
          Math.abs(dy / 2),
          0,
          0,
          2 * Math.PI,
        )
      if (solid) c.fill()
      else c.stroke()
    } else {
      if (tool === 'eraser') c.globalCompositeOperation = 'destination-out'
      if (!dx && !dy) {
        c.arc(a.x, a.y, weight / 2, 0, Math.PI * 2)
        c.fill()
      } else {
        c.moveTo(a.x, a.y)
        c.lineTo(at.x, at.y)
        if (tool === 'arrow') {
          const head = Math.min(Math.hypot(dx, dy) * 0.44, weight * 3 + 13)
          const angle = Math.atan2(dy, dx)
          for (const d of [angle - 0.54, angle + 0.54]) {
            c.moveTo(at.x, at.y)
            c.lineTo(at.x - head * Math.cos(d), at.y - head * Math.sin(d))
          }
          this.bounds(at, head + weight)
        }
        c.stroke()
      }
      if (free) this.from = at
    }
    c.restore()
    if (!this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0
        this.render(c)
      })
  }
  sample(at: Point) {
    const x = Math.min(this.w - 1, Math.floor(at.x)),
      y = Math.min(this.h - 1, Math.floor(at.y))
    return (
      '#' +
      Array.from(this.view.getImageData(x, y, 1, 1).data.slice(0, 3), (v) =>
        v.toString(16).padStart(2, '0'),
      ).join('')
    )
  }
  fill(at: Point, color: string) {
    const before = this.marks.getImageData(0, 0, this.w, this.h)
    const shown = this.view.getImageData(0, 0, this.w, this.h)
    const x = Math.min(this.w - 1, Math.floor(at.x)),
      y = Math.min(this.h - 1, Math.floor(at.y))
    if (!flood(shown, before, x, y, color)) return
    this.preview.putImageData(before, 0, 0)
    this.left = this.top = 0
    this.right = this.w
    this.bottom = this.h
    this.commit()
  }
  // Store only the changed rectangle. Undo and redo exchange the patch's
  // pixels in place, so their combined memory use stays bounded.
  commit() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    const x = Math.max(0, Math.floor(this.left)),
      y = Math.max(0, Math.floor(this.top))
    const w = Math.min(this.w, Math.ceil(this.right)) - x,
      h = Math.min(this.h, Math.ceil(this.bottom)) - y
    if (w < 1 || h < 1) return
    const data = this.marks.getImageData(x, y, w, h)
    const next = this.preview.getImageData(x, y, w, h)
    const before = new Uint32Array(data.data.buffer),
      after = new Uint32Array(next.data.buffer)
    let i = 0
    while (i < before.length && before[i] === after[i]) i++
    if (i === before.length) return this.render(this.marks)
    this.marks.putImageData(next, x, y)
    this.future = []
    this.past.push({ x, y, data })
    let bytes = this.past.reduce((sum, p) => sum + p.data.data.byteLength, 0)
    while (this.past.length > 100 || bytes > 40 * 1024 * 1024)
      bytes -= this.past.shift()!.data.data.byteLength
    this.render(this.marks)
  }
  step(redo: boolean) {
    const item = (redo ? this.future : this.past).pop()
    if (!item) return
    const { x, y, data } = item
    const current = this.marks.getImageData(x, y, data.width, data.height)
    this.marks.putImageData(data, x, y)
    const target = redo ? this.past : this.future
    target.push({ x, y, data: current })
    this.render(this.marks)
  }
}
