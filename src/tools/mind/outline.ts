export type Topic = { id: number; title: string; children: Topic[] }
type Outline = { root?: Topic; message?: string }
const limit = 30000
const tooLong = '大纲超过 3 万字符，请拆成几张导图。'

export async function readOutline(file: File) {
  if (!/\.(md|markdown|txt)$/i.test(file.name))
    throw new Error('请选择 Markdown 或 TXT 文件。')
  // UTF-8 needs at most three bytes per UTF-16 code unit, plus an optional BOM.
  if (file.size > limit * 3 + 3) throw new Error(tooLong)
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(
      await file.arrayBuffer(),
    )
    if (text.includes('\0')) throw new Error()
  } catch {
    throw new Error('无法读取，请确认文件为 UTF-8 编码的文本。')
  }
  const parsed = outline(text)
  if (!parsed.root)
    throw new Error(parsed.message || '没有找到可用的大纲内容。')
  return text
}

// Parse only structure. Labels remain literal text, even links and HTML.
export function outline(text: string): Outline {
  if (text.length > limit) return { message: tooLong }
  const top: Topic = { id: 0, title: '思维导图', children: [] }
  const headings = [{ level: 0, node: top }]
  const lists: typeof headings = []
  let id = 0
  for (const raw of text.split(/\r\n?|\n/)) {
    const line = raw
      .replace(/\t/g, '  ')
      .replace(/[^\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    const value = line.trim()
    if (!value) continue
    const heading = /^(#{1,6})(?:\s+|$)/.exec(value)
    const bullet = /^(?:[-*+]|\d+[.)])(?:\s+|$)/.exec(value)
    const title = value.slice((heading ?? bullet)?.[0].length ?? 0).trim()
    if (!title) continue
    if (++id > 400) return { message: '节点超过 400 个，请按主题拆分。' }
    const node: Topic = { id, title, children: [] }
    if (heading || (!bullet && id === 1)) {
      lists.length = 0
      const level = heading ? heading[1].length : 1
      while (headings.at(-1)!.level >= level) headings.pop()
      headings.at(-1)!.node.children.push(node)
      headings.push({ level, node })
    } else {
      const level = line.length - line.trimStart().length
      while (lists.length && lists.at(-1)!.level >= level) lists.pop()
      const parent = lists.at(-1) ?? headings.at(-1)!
      parent.node.children.push(node)
      lists.push({ level, node })
    }
  }
  return id ? { root: top.children.length === 1 ? top.children[0] : top } : {}
}

const colors = [
  ['#cbf3df', '#238567'],
  ['#ffe2bf', '#c56c32'],
  ['#dcdfff', '#7466c9'],
  ['#ffdce8', '#ba5478'],
  ['#c7eeff', '#3579ac'],
]
export const font = 'Segoe UI, Microsoft YaHei, sans-serif'
const measure = document.createElement('canvas').getContext('2d')!

function wrap(title: string, size: number) {
  measure.font = '600 ' + size + 'px ' + font
  const lines: string[] = []
  let line = ''
  for (const ch of title) {
    if (line && measure.measureText(line + ch).width > 174) {
      lines.push(line)
      line = ''
    }
    line += ch
  }
  lines.push(line)
  const width = Math.ceil(
    Math.max(...lines.map((s) => measure.measureText(s).width)),
  )
  return { lines, width, height: lines.length * 22 + 12 }
}

export function layout(root: Topic, folded: Set<number>) {
  const margin = 16
  let right = 0
  function branch(topic: Topic, depth: number, x: number, color: number) {
    const size = depth === 0 ? 17 : 15
    const { lines, width, height } = wrap(topic.title, size)
    const parent = !!topic.children.length
    const w = width + (parent ? 44 : 26)
    right = Math.max(right, x + w)
    const [fill, stroke] = colors[color % colors.length]
    return {
      topic,
      lines,
      size,
      parent,
      x,
      y: 0,
      w,
      h: height,
      stroke,
      fill: depth === 0 ? '#273e60' : depth === 1 ? fill : '#ffffff',
    }
  }
  type Box = ReturnType<typeof branch>
  const boxes: Box[] = []
  const paths: { d: string; stroke: string }[] = []
  function place(
    topic: Topic,
    depth: number,
    x: number,
    top: number,
    color: number,
  ) {
    const box = branch(topic, depth, x, color)
    boxes.push(box)
    let bottom = top
    const end = x + box.w
    const children: Box[] = []
    if (!folded.has(topic.id)) {
      topic.children.forEach((child, i) => {
        const index = boxes.length
        bottom = place(
          child,
          depth + 1,
          end + 32,
          bottom + (i ? 12 : 0),
          depth ? color : i,
        )
        children.push(boxes[index])
      })
    }
    bottom = Math.max(bottom, top + box.h)
    box.y = (top + bottom) / 2
    for (const dest of children) {
      paths.push({
        d: `M${end} ${box.y} C${end + 17} ${box.y} ${end + 15} ${dest.y} ${dest.x} ${dest.y}`,
        stroke: dest.stroke,
      })
    }
    return bottom
  }
  const height = place(root, 0, margin, margin, 0) + margin
  return { boxes, paths, width: right + margin, height }
}
