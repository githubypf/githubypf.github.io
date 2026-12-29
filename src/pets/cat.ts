import { BUILDS, PATTERNS, PATTERN_BUILD, TABBY } from '../vendor/pet'
import type { Motion } from './motion'

type Ink = CanvasRenderingContext2D
type Build = {
  headRx?: number
  headRy?: number
  earOut?: number
  earW?: number
  bodyW?: number
  fluff?: boolean
  cheek?: number
}
const halo = '#fff6de'
const wave = (frame: number, period: number) =>
  Math.sin((2 * Math.PI * frame) / period)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function block(
  c: Ink,
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
// Stair-stepped scan lines keep the edges crisp when a limb changes angle.
function oval(
  c: Ink,
  color: string,
  x: number,
  y: number,
  rx: number,
  ry: number,
) {
  c.fillStyle = color
  const rows = Math.round(ry)
  for (let i = 0; i < rows; i++) {
    const t = ((i + 0.5) * 2) / rows - 1
    const w = 2 * Math.round((rx * Math.sqrt(1 - t * t)) / 2)
    c.fillRect(Math.round(x) - w, Math.round(y) - rows + i * 2, w * 2, 2)
  }
}
function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 70
  return canvas.getContext('2d')!
}

// Each coat gets a cached face plate. Ears, eyes and mouth move independently
// on a second layer before the entire head rotates around the shared pivot.
export function movingCat(index: number) {
  const p = PATTERNS[index] ?? PATTERNS[0]
  const breed: Build = BUILDS[PATTERN_BUILD[index]] ?? {}
  const tabby = TABBY[index]
  const bw = breed.bodyW ?? 1
  const rx = (breed.headRx ?? 6.3) * 4 + 2
  const ry = (breed.headRy ?? 5.8) * 4 + 1
  const face = layer(),
    head = layer()
  const outline = p.outline
  const sides = [-1, 1]
  const layers: [number, string][] = [
    [5, halo],
    [3, outline],
    [0, p.coat],
  ]
  for (const [d, color] of layers) {
    const inset = color === halo ? 1 : 0
    oval(face, color, 48, 35 + inset, rx + d, ry + d - inset)
    if (breed.fluff || breed.cheek) {
      for (const side of sides)
        oval(
          face,
          color,
          48 + side * (rx - 4),
          42,
          (breed.fluff ? 10 : 6) + d,
          10 + d,
        )
    }
  }
  if (tabby) {
    for (const side of sides) {
      block(face, p.mark, 46 + side * 7, 14, 4, 8)
      block(face, p.mark, 46 + side * (rx - 3), 35, 6, 4)
      block(face, p.mark, 46 + side * (rx - 4), 42, 4, 3)
    }
    block(face, p.mark, 46, 12, 4, 14)
  }
  oval(face, p.white, 48, 51, 13, 8)
  block(face, p.nose, 44, 44, 8, 4)
  block(face, outline, 47, 48, 2, 4)

  function ear(side: number, m: Motion) {
    const { frame, headY, tilt } = m
    const relax = m.action === 'pet' ? 0.8 : m.curl * 0.45
    const base = 48 + side * (breed.earOut ?? 4) * 4
    const twitch = Math.max(
      0,
      1 - Math.abs(((frame + (side < 0 ? 8 : 0)) % 49) - 12) / 3,
    )
    const tip = base + side * (4 + 5 * twitch + 7 * relax)
    // Fold the high ear slightly during a nuzzle so its tip stays in frame.
    const rise = (tip - 48) * Math.sin((tilt * Math.PI) / 180)
    const y = Math.max(7 + 3 * twitch + 5 * relax, 8 - headY - rise)
    const ew = (breed.earW ?? 2.4) * 4
    for (const [d, color] of layers) {
      for (let i = 0; i <= 6; i++) {
        const k = i / 6,
          w = 2 + ew * k + d
        block(
          head,
          d === 0 ? p.mark : color,
          mix(tip, base, k) - w,
          mix(y, 24, k) - d,
          2 * w,
          4 + 2 * d,
        )
      }
    }
    for (let i = 0; i < 4; i++) {
      const k = 0.25 + i / 5,
        w = 2 + i
      block(head, p.inner, mix(tip, base, k) - w, mix(y, 22, k), 2 * w, 4)
    }
  }
  function expression(m: Motion, closed: boolean, dx: number, dy: number) {
    const { action, frame: f, bite } = m
    const asleep = action === 'sleep' || (action === 'wake' && f < 9)
    const happy =
      (action === 'pet' && f >= 1 && f < 22) ||
      (action === 'eat' && (f >= 26 || (f > 6 && f % 8 < 3)))
    const yawn =
      action === 'wake' ? Math.max(0, Math.sin((Math.PI * (f - 3)) / 10)) : 0
    const eye = '#302435'
    for (const side of sides) {
      const x = 48 + side * 13
      if (asleep || happy || closed) {
        const y = happy ? 33 : 37
        block(head, eye, x - 5, y, 10, 3)
        for (const tip of sides)
          block(head, eye, x + tip * 6 - 2, y + (happy ? 3 : -2), 4, 3)
      } else {
        const r = action === 'drag' || action === 'play' ? 9 : 8
        oval(head, eye, x, 34, r, r + 1)
        oval(head, p.eye, x, 34, r - 2, r - 1)
        const look = x + dx,
          up = 34 + dy
        oval(head, '#191626', look, up, r - 4, r - 1)
        block(head, 'white', look - 4, up - 5, 4, 4)
        block(head, '#fff6d8', look + 2, up + 2, 2, 2)
      }
      if (happy || asleep || action === 'drag') {
        const cheek = x + side * 3
        oval(head, '#f58989', cheek, 45, happy ? 7 : 5, 3)
        block(head, '#ffc2ba', cheek - 2, 44, 2, 2)
      }
      const whisker = 48 + side * (rx - 4)
      block(head, outline, Math.min(whisker, whisker + side * 12), 44, 12, 2)
      block(head, outline, Math.min(whisker, whisker + side * 8), 49, 8, 2)
    }
    const opening = Math.max(bite, yawn, action === 'drag' ? 0.45 : 0)
    if (opening > 0.1) {
      oval(head, '#602a38', 48, 52, 4 + opening * 3, 3 + opening * 4)
      oval(head, '#fb8583', 48, 53 + opening * 2, 3 + opening, 2)
    } else {
      block(head, outline, 41, 51, 14, 2)
      block(head, outline, 40, 49, 3, 3)
      block(head, outline, 53, 49, 3, 3)
      block(head, p.white, 46, 52, 4, 2)
      if (action === 'eat' && f >= 27 && f < 35) {
        const t = (f - 27) / 8
        const x = 48 + 6 * Math.cos(t * Math.PI)
        const y = 56 - 8 * Math.sin(t * Math.PI)
        oval(head, '#a73b50', x, y, 5, 5)
        oval(head, '#ff8495', x, y, 4, 3)
        block(head, '#ff8495', x - 2, Math.min(51, y), 4, 3 + Math.abs(51 - y))
      }
    }
  }
  function tail(c: Ink, m: Motion) {
    const t = m.action === 'eat' ? 0 : m.curl,
      f = m.frame
    const base = 67 + 31 * m.curl
    const wag = wave(f, m.action === 'play' ? 8 : m.action === 'pet' ? 12 : 36)
    const points = []
    // Swing behind the haunch while sitting, then wrap around the paws.
    for (let i = 0; i <= 22; i++) {
      const u = i / 22,
        v = 1 - u
      const start = v * v * v,
        a = 3 * v * v * u,
        b = 3 * v * u * u,
        end = u * u * u
      const x =
        start * base +
        a * mix(99, 123, t) +
        b * mix(116, 78, t) +
        end * mix(102 + wag * 8, 38 + wag * 3, t)
      const y =
        start * mix(103, 92, t) +
        a * 119 +
        b * mix(88, 121, t) +
        end * mix(69 + wag * 6, 117 + wag * 2, t)
      points.push([x, y])
    }
    for (const [d, color] of layers) {
      const r = 6 + d
      points.forEach(([x, y], i) => {
        const shade = i > 18 || (tabby && i > 7 && i % 5 < 2)
        const ink = !d && shade ? p.mark : color
        block(c, ink, x - r, y - r + 3, 2 * r, 2 * r - 6)
        block(c, ink, x - r + 3, y - r, 2 * r - 6, 2 * r)
      })
    }
  }
  function paw(c: Ink, x: number, y: number, pads: boolean) {
    oval(c, outline, x, y, 10, 8)
    oval(c, p.white, x, y, 8, 6)
    if (pads) {
      oval(c, p.nose, x, y + 1, 4, 3)
      for (const side of sides) block(c, p.nose, x + side * 4 - 1, y - 4, 2, 2)
    } else {
      block(c, outline, x - 1, y + 2, 2, 4)
    }
  }
  function body(c: Ink, m: Motion) {
    const { action, frame: f, curl: t } = m
    const drag = action === 'drag'
    const breath = (1 - wave(f - 3, 36)) * 1.3
    const rumpX = mix(50, 76, t),
      rumpY = drag ? 86 : mix(96, 94, t)
    const shoulderX = mix(49, 60, t) + m.headX * 0.4
    const shoulderY = mix(76, 93, t) + Math.min(0, m.headY) * 0.45
    for (const [d, color] of layers) {
      oval(
        c,
        color,
        rumpX,
        rumpY,
        27 * bw + 9 * t + d,
        (drag ? 17 : 20) + t * (5 + breath) + d,
      )
      oval(c, color, shoulderX, shoulderY, 21 * bw + 4 * t + d, 32 - 9 * t + d)
    }
    if (tabby) {
      for (let i = 0; i < 3; i++)
        block(
          c,
          p.mark,
          rumpX + 13 + i * 5,
          rumpY - 12 - i * 3 * t,
          4,
          12 - i * 2,
        )
    }
    if (p.patch !== p.coat) {
      oval(c, p.patch, rumpX + 13, rumpY, 10, 12)
      oval(c, p.patch, shoulderX - 11, shoulderY, 7, 10)
    }
    oval(c, p.white, shoulderX, shoulderY, breed.fluff ? 16 : 13, 23 - 6 * t)
    for (const side of sides) {
      const sway = drag ? wave(f, 15) * 6 : 0
      if (drag) {
        const heel = 49 + side * 16 + sway
        block(c, outline, heel - 7, 91, 14, 20)
        block(c, p.coat, heel - 5, 91, 10, 19)
        paw(c, heel, 112 + side * 3 * wave(f, 16), true)
      }
      const lift = action === 'play' ? Math.max(0, side * wave(f, 16)) : 0
      const fromX = shoulderX + side * 12
      const px =
        mix(49 + side * 10, 42 + side * 17, t) +
        side * (lift * 24 + (drag ? 11 : 0)) +
        sway
      const py = drag
        ? 88 + side * 4 * wave(f, 13)
        : 114 - lift * 42 + (action === 'wake' ? 4 * wave(f, 32) : 0)
      for (const d of [3, 0]) {
        for (let i = 0; i <= 9; i++) {
          const x = mix(fromX, px, i / 9)
          const y = mix(shoulderY + 4, py, i / 9)
          block(c, d ? outline : p.coat, x - 6 - d, y - 5, 12 + d * 2, 11)
        }
      }
      oval(c, p.coat, fromX, shoulderY, 7, 5)
      if (tabby && !drag && !lift) block(c, p.mark, px - 6, py - 15, 12, 4)
      paw(c, px, py, drag || lift > 0.4)
    }
  }
  return (ctx: Ink, m: Motion, closed = false, dx = 0, dy = 0) => {
    ctx.clearRect(0, 0, 124, 132)
    if (m.curl < 0.7) tail(ctx, m)
    body(ctx, m)
    head.clearRect(0, 0, 96, 70)
    for (const side of sides) ear(side, m)
    head.drawImage(face.canvas, 0, 0)
    expression(m, closed, dx, dy)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(48 + m.headX, 36 + m.headY)
    ctx.rotate((m.tilt * Math.PI) / 180)
    ctx.drawImage(head.canvas, -48, -36)
    ctx.restore()
    if (m.curl >= 0.7) tail(ctx, m)
  }
}
