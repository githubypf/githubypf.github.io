export const tints = [
  ['蜜桃粉', '#ff7fa4', '#ffd6bd'],
  ['蜂蜜金', '#ffb444', '#fff8af'],
  ['薄荷青', '#45e7db', '#c4ffc8'],
  ['风铃紫', '#b994ff', '#ffd7fd'],
  ['晴空蓝', '#57b9ff', '#caf9ff'],
]

export type Bloom = {
  x: number
  y: number
  radius: number
  shape: number
  color: number
  start: number
}

const tau = Math.PI * 2
const span = 2400
export const ascent = 520
export const lifetime = span + ascent

// Coordinates on three concentric rings, a heart and a five-point star.
// Precompute the outlines once, sharing them across every performance.
function point(shape: number, i: number) {
  const outer = i < 60
  const a = (i * tau) / (outer ? 60 : 30)
  let x = Math.sin(a),
    y = -Math.cos(a)
  if (shape === 1) {
    x = x ** 3
    y =
      (2 -
        13 * Math.cos(a) +
        5 * Math.cos(2 * a) +
        2 * Math.cos(3 * a) +
        Math.cos(4 * a)) /
      18
  } else if (shape === 2) {
    const t = i / (outer ? 6 : 3)
    const from = Math.floor(t),
      p = t - from
    const r = from % 2 ? 0.46 : 1
    const b = (from * tau) / 10
    x = Math.sin(b) * r * (1 - p) + Math.sin(b + tau / 10) * (1.46 - r) * p
    y = -Math.cos(b) * r * (1 - p) - Math.cos(b + tau / 10) * (1.46 - r) * p
  }
  const size = outer ? (shape === 0 && i % 2 ? 0.76 : 1) : 0.46
  return {
    x: x * size,
    y: y * size,
    outer,
    trail: shape === 0 || i % 3 === 0,
    phase: ((i * 17) % 11) / 11,
  }
}
const patterns = [0, 1, 2].map((shape) =>
  Array.from({ length: 90 }, (_, i) => point(shape, i)),
)

export function paint(
  ctx: CanvasRenderingContext2D,
  b: Bloom,
  age: number,
  still = false,
) {
  const [, color, light] = tints[b.color]
  const dot = (
    x: number,
    y: number,
    n: number,
    tint: string,
    opacity: number,
  ) => {
    ctx.fillStyle = tint
    ctx.globalAlpha = opacity
    ctx.fillRect(Math.round(x), Math.round(y), n, n)
  }
  if (age < ascent) {
    for (let i = 0; i < 16; i++) {
      const progress = (age - 10 * i) / ascent
      if (progress < 0) break
      const y = b.y + (181 - b.y) * (1 - progress) ** 1.55
      const x =
        b.x + (256 - b.x) * 0.14 * (1 - progress) + Math.sin(progress * 8) * 1.5
      dot(x, y, i < 4 ? 2 : 1, i < 3 ? light : color, 1 - i / 16)
    }
    return
  }
  const t = (age - ascent) / span
  const reach = 1 - (1 - t) ** 5
  const intensity = Math.min(1, 0.15 + t * 7, (1 - t) * 1.9)
  const cx = b.x,
    cy = b.y + t * t * 22
  const radius = b.radius * reach
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius + 4)
  glow.addColorStop(0, light + '51')
  glow.addColorStop(0.6, color + '30')
  glow.addColorStop(1, color + '00')
  ctx.fillStyle = glow
  ctx.globalAlpha = intensity
  ctx.fillRect(cx - radius - 4, cy - radius - 4, radius * 2 + 8, radius * 2 + 8)
  // A small golden rosette opens inside the larger bloom.
  if (b.shape === 0) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      for (let j = 1; j <= 4; j++) {
        const distance = radius * j * 0.052
        dot(
          cx + Math.cos(a) * distance,
          cy + Math.sin(a) * distance,
          1,
          j === 4 ? '#fffad1' : '#ffc479',
          intensity * (0.28 + j * 0.15),
        )
      }
    }
  }
  for (const [i, s] of patterns[b.shape].entries()) {
    const k = 1 + (s.phase - 0.5) * t * t * 0.37
    const x = s.x * radius * k,
      y = s.y * radius * k
    const opacity = intensity * (1 - s.phase * t * 0.85)
    if (s.trail) {
      for (let j = 1; j <= 7; j++) {
        const lag = j * (0.05 + t * 0.026)
        dot(
          cx + x * (1 - lag),
          cy + y * (1 - lag) - lag * 13 * t,
          1,
          color,
          opacity * (1 - j / 9),
        )
      }
    }
    const px = cx + x,
      py = cy + y
    dot(px - 1, py - 1, 4, color, opacity * 0.17)
    dot(px, py, s.outer ? 2 : 1, i % 3 === 0 ? light : color, opacity)
    if (i % 5 === 0) {
      dot(px - 1, py, 1, light, opacity)
      dot(px + 1, py, 1, light, opacity)
      dot(px, py - 1, 1, light, opacity)
      dot(px, py + 1, 1, light, opacity)
      dot(px, py, 1, '#fff9e0', opacity)
    }
    if (i % 4 === 0) {
      const fall = radius * (0.66 + s.phase * 0.62)
      dot(
        cx + Math.sin(i) * fall,
        cy + Math.cos(i) * fall + t * t * 12,
        1,
        light,
        opacity,
      )
    }
  }
  // Keep the reflection broken up by the same little waves as the bay.
  for (let i = 0; i < 34; i++) {
    const depth = (i * 17) % 49
    const x = cx + Math.sin(i * 53 + (still ? 0 : t * 3)) * (6 + depth * 0.32)
    ctx.fillStyle = i % 4 ? color : light
    ctx.globalAlpha = intensity * (0.67 - depth * 0.01)
    ctx.fillRect(Math.round(x) - 4, 198 + depth, 3 + (i % 9), 1)
  }
}
