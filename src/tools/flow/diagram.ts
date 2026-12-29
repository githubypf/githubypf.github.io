type Shape = 'box' | 'pill' | 'decision'
type Box = {
  x: number
  y: number
  w: number
  h: number
  shape: Shape
  text: string[]
  color: number
}
type Link = {
  d: string
  head: string
  title: string
  x: number
  y: number
  dashed?: boolean
}
export type Diagram = {
  width: number
  height: number
  boxes: Box[]
  links: Link[]
  lifelines?: string[]
}

export const font = 'Segoe UI, Microsoft YaHei, sans-serif'
const ctx = document.createElement('canvas').getContext('2d')!
ctx.font = '600 15px ' + font
const width = (text: string) => Math.ceil(ctx.measureText(text).width)
const arrow = /--?>>?|→/
function lines(text: string) {
  const result: string[] = []
  let line = ''
  for (const ch of text) {
    if (line && width(line + ch) > 160) {
      result.push(line)
      line = ''
    }
    line += ch
  }
  result.push(line)
  return result
}
type Input = { text: string; n: number }
function invalid(n: number, hint: string): never {
  throw new Error('第 ' + n + ' 行：' + hint)
}
export function diagram(text: string, kind: 'flow' | 'sequence') {
  if (text.length > 15000) throw new Error('文本过长，请分成几张图。')
  const rows: Input[] = []
  text.split(/\r?\n/).forEach((raw, i) => {
    const text = raw.trim()
    if (!text || text.startsWith('%%')) return
    if (
      !rows.length &&
      (kind === 'flow'
        ? /^(flowchart|graph) T[DB]$/i
        : /^sequenceDiagram$/i
      ).test(text)
    )
      return
    if (text.length > 400) invalid(i + 1, '一行最多 400 个字符。')
    if (/[^\t\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u.test(text))
      invalid(i + 1, '有无法导出的控制字符，请检查此行。')
    if (rows.length >= 70) invalid(i + 1, '请将超过 70 行的图表拆开。')
    rows.push({ text, n: i + 1 })
  })
  if (!rows.length) return
  return kind === 'flow' ? flow(rows) : sequence(rows)
}

type Step = {
  title: string
  shape: Shape
  defined: boolean
  next: Step[]
  level: number
}
function flow(rows: Input[]): Diagram {
  const nodes = new Map<string, Step>()
  const edges: { a: Step; b: Step; label: string }[] = []
  function node(value: string, n: number) {
    const part = value.trim()
    const syntax = /^([^\[\]{}()|]*?)(?:\[(.+)\]|\{(.+)\}|\((.+)\))?$/.exec(
      part,
    )
    if (!part || !syntax)
      invalid(n, '请填写节点，并检查 []、{}、() 和 | 是否成对。')
    const [, name, box, diamond, pill] = syntax
    const title = (box ?? diamond ?? pill ?? name).trim()
    const id = name.trim() || title
    if (!title || title.length > 48 || id.length > 48)
      invalid(n, '节点名称应为 1 至 48 个字符。')
    const shape: Shape = diamond ? 'decision' : pill ? 'pill' : 'box'
    const defined = !!(box || diamond || pill)
    let step = nodes.get(id)
    if (!step) {
      if (nodes.size >= 45) invalid(n, '一张图最多 45 个节点。')
      step = { title, shape, defined, next: [], level: 0 }
      nodes.set(id, step)
    } else if (defined) {
      if (step.defined && (step.shape !== shape || step.title !== title))
        invalid(n, '同一代号不能表示两个不同节点。')
      Object.assign(step, { title, shape, defined })
    }
    return step
  }
  for (const { text, n } of rows) {
    const parts = text.split(arrow)
    if (parts.length === 1 && !/[\])}]$/.test(text))
      invalid(n, '用 -> 连接两个节点，如 A -> B。')
    let a = node(parts[0], n)
    for (const part of parts.slice(1)) {
      const marker = /^\s*\|([^|]+)\|/.exec(part)
      const label = marker?.[1].trim() ?? ''
      if (width(label) > 100) invalid(n, '分支文字太长，请用简短的条件。')
      const b = node(part.slice(marker?.[0].length ?? 0), n)
      if (edges.length >= 90) invalid(n, '一张图最多 90 条连线。')
      a.next.push(b)
      edges.push({ a, b, label })
      a = b
    }
  }

  // Rank along forward edges. Links back to an ancestor run outside the rows.
  const order: Step[] = []
  const seen = new Set<Step>()
  function visit(step: Step) {
    if (seen.has(step)) return
    seen.add(step)
    step.next.forEach(visit)
    order.push(step)
  }
  const all = [...nodes.values()]
  all.filter((step) => !edges.some((e) => e.b === step)).forEach(visit)
  all.forEach(visit)
  order.reverse().forEach((step, i) => {
    for (const next of step.next) {
      if (order.indexOf(next) > i)
        next.level = Math.max(next.level, step.level + 1)
    }
  })
  const positions = new Map<Step, Box>()
  const groups: Box[][] = []
  for (const step of all) {
    const text = lines(step.title)
    const decision = step.shape === 'decision'
    const w = Math.max(88, Math.max(...text.map(width)) + 32)
    const box: Box = {
      x: 0,
      y: 0,
      text,
      w: decision ? w * 1.55 : w,
      h: (text.length * 21 + 17) * (decision ? 1.65 : 1),
      shape: step.shape,
      color: decision
        ? 1
        : step.shape === 'pill'
          ? 0
          : 2 + (positions.size % 3),
    }
    positions.set(step, box)
    ;(groups[step.level] ??= []).push(box)
  }
  const widths = groups.map((group) =>
    group.reduce((sum, b) => sum + b.w + 36, -36),
  )
  const span = Math.max(...widths)
  const margin = 22 + Math.max(...edges.map((e) => width(e.label) / 2), 0)
  const returning = edges.some(({ a, b }) => a.level >= b.level)
  let y = returning ? 48 : 22
  groups.forEach((group, i) => {
    const h = Math.max(...group.map((b) => b.h))
    let x = margin + (span - widths[i]) / 2
    for (const box of group) {
      box.x = x + box.w / 2
      box.y = y + h / 2
      x += box.w + 36
    }
    y += h + 54
  })
  const links: Link[] = []
  let gutter = margin + span
  for (const { a, b, label } of edges) {
    const start = positions.get(a)!,
      end = positions.get(b)!
    const y1 = start.y + start.h / 2,
      y2 = end.y - end.h / 2
    const mid = (y1 + y2) / 2
    let d = `M${start.x} ${y1}`
    let left = (start.x + end.x) / 2
    if (a.level + 1 === b.level) {
      d += ` C${start.x} ${mid} ${end.x} ${mid} ${end.x} ${y2 - 5}`
    } else {
      gutter += Math.max(36, width(label) + 18)
      left = gutter
      d += ` V${y1 + 16} H${left} V${y2 - 16} H${end.x} V${y2 - 5}`
    }
    links.push({
      d,
      head: `M${end.x} ${y2}l-5 -9h10Z`,
      title: label,
      x: left,
      y: mid,
    })
  }
  return {
    width: gutter + margin,
    height: y - 54 + (returning ? 48 : 22),
    boxes: [...positions.values()],
    links,
  }
}

function sequence(rows: Input[]): Diagram {
  const participants: string[] = []
  const messages = rows.map(({ text, n }) => {
    const split = text.search(/[:：]/)
    const route = text.slice(0, split)
    const [a, b, extra] = route.split(arrow).map((s) => s.trim())
    const title = text.slice(split + 1).trim()
    if (split < 0 || !a || !b || extra !== undefined || !title)
      invalid(n, '每行写「甲 -> 乙: 消息」或「乙 --> 甲: 回复」。')
    if (a.length > 20 || b.length > 20 || title.length > 48)
      invalid(n, '参与者最多 20 字，消息最多 48 字。')
    for (const name of [a, b])
      if (!participants.includes(name)) participants.push(name)
    if (participants.length > 12) invalid(n, '一张时序图最多 12 名参与者。')
    return { a, b, title, dashed: route.includes('-->') }
  })
  const w = Math.max(82, ...participants.map((s) => width(s) + 26))
  const gap = Math.max(w + 30, ...messages.map((m) => width(m.title) + 38))
  const position = (name: string) =>
    20 + w / 2 + participants.indexOf(name) * gap
  const boxes: Box[] = participants.map((name, i) => ({
    x: position(name),
    y: 38,
    w,
    h: 40,
    shape: 'box',
    color: i % 5,
    text: [name],
  }))
  const links: Link[] = []
  let y = 110
  let right = boxes.at(-1)!.x + w / 2
  for (const { a, b, title, dashed } of messages) {
    const start = position(a),
      end = position(b)
    const self = start === end
    const dir = end > start ? 1 : -1
    const loop = width(title) + 28
    if (self) right = Math.max(right, start + loop)
    const tip = self ? y + 22 : y
    links.push({
      d: self
        ? `M${start} ${y} h${loop} v22 H${end + 3}`
        : `M${start} ${y} H${end - dir * 3}`,
      head: `M${end} ${tip} l${-9 * dir} -5 v10Z`,
      x: self ? start + loop / 2 : (start + end) / 2,
      y: y - 16,
      title,
      dashed,
    })
    y = tip + 55
  }
  const lifelines = boxes.map((b) => `M${b.x} 58 V${y - 25}`)
  return { width: right + 20, height: y - 8, boxes, links, lifelines }
}
