import { letter, night, sunset } from './scenes'

export type Theme = 'sunset' | 'letter' | 'night'
export type Card = {
  text: string
  author: string
  date: string
  theme: Theme
  tall: boolean
}
const themes = { sunset, letter, night }
const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity: 'grapheme' })
    : undefined
const starts = /^[，。！？；：、…）》」』】’”!?.,:;\])]/u
const opens = /^[（《「『【‘“(\[]/u
const word = /^[a-zA-Z0-9_]/

function paragraphs(text: string) {
  return text
    .replace(/\r\n?/g, '\n')
    .trim()
    .replace(/\n(?:[ \t]*\n)+/g, '\n\n')
    .split('\n')
    .map((line) =>
      segmenter
        ? Array.from(segmenter.segment(line), (s) => s.segment)
        : Array.from(line),
    )
}

// Keep emoji clusters together and prefer word boundaries for Latin runs.
function wrap(
  c: CanvasRenderingContext2D,
  parts: string[][],
  width: number,
  limit: number,
) {
  const lines: string[] = []
  const widths = new Map<string, number>()
  for (const chars of parts) {
    if (!chars.length) lines.push('')
    let from = 0
    while (from < chars.length) {
      let end = from,
        used = 0
      while (end < chars.length) {
        const ch = chars[end]
        if (!widths.has(ch)) widths.set(ch, c.measureText(ch).width)
        used += widths.get(ch)!
        if (used > width) break
        end++
      }
      if (end < chars.length && end > from + 1) {
        if (word.test(chars[end])) {
          let start = end
          while (start > from && word.test(chars[start - 1])) start--
          if (start > from) end = start
        }
        while (
          end > from + 1 &&
          (starts.test(chars[end]) || opens.test(chars[end - 1]))
        )
          end--
      }
      end = Math.max(from + 1, end)
      lines.push(chars.slice(from, end).join('').trimEnd())
      if (lines.length > limit) return lines
      from = end
      while (chars[from] === ' ') from++
    }
  }
  return lines
}

export function render(canvas: HTMLCanvasElement, card: Card, page: number) {
  const { theme, tall } = card
  const dark = theme === 'night',
    paper = theme === 'letter'
  const h = tall ? 640 : 480
  const width = 384
  const top = dark ? 109 : paper ? 112 : 70
  const bottom = h - (dark ? 81 : paper ? 75 : 183)
  const body = card.text.trim()
  canvas.width = 1440
  canvas.height = h * 3
  const c = canvas.getContext('2d')!
  c.scale(3, 3)
  themes[theme](c, h)
  if (body.length > 12000)
    throw new Error('文字太长，请分段制作，每次不超过 12000 个字符。')
  if (card.author.length > 300) throw new Error('署名太长，请适当缩短。')
  const ink = dark ? '#fff5dc' : paper ? '#374d59' : '#482b46'
  const accent = dark ? '#ffe5ab' : paper ? '#885044' : '#764660'
  const date = card.date.replaceAll('-', '.')
  c.fillStyle = accent
  c.textBaseline = 'middle'
  c.font = 'bold 14px Consolas, monospace'
  c.textAlign = dark ? 'center' : 'left'
  if (date) c.fillText(date, dark ? 240 : 48, dark ? h - 60 : paper ? 61 : 43)
  const signature = '500 16px "Microsoft YaHei",sans-serif'
  c.font = signature
  const by = card.author.trim()
    ? wrap(c, paragraphs(card.author), width - 36, 4)
    : []
  if (by.length > 4) throw new Error('署名超过四行，请缩短后再导出。')
  const available = bottom - top - (by.length ? by.length * 23 + 16 : 0)
  const parts = paragraphs(body)
  const font = paper
    ? '"STKaiti","KaiTi","SimSun",serif'
    : '"PingFang SC","Microsoft YaHei",sans-serif'
  let lines: string[] = [],
    height = 0,
    perPage = 1
  for (const size of [34, 31, 28, 25, 22, 20, 18]) {
    c.font = (paper ? '600 ' : 'bold ') + size + 'px ' + font
    height = Math.ceil(size * 1.48)
    perPage = Math.max(1, Math.floor(available / height))
    lines = wrap(c, parts, width, size === 18 ? Infinity : perPage)
    if (lines.length <= perPage) break
  }
  const count = Math.max(1, Math.ceil(lines.length / perPage))
  const selected = lines.slice(page * perPage, (page + 1) * perPage)
  let y = top + (available - selected.length * height) / 2
  c.fillStyle = ink
  for (const line of selected) {
    c.fillText(line, dark ? 240 : 48, y + height / 2, width)
    if (paper) {
      c.fillStyle = '#b8c2bb'
      c.fillRect(48, y + height, 384, 0.75)
      c.fillStyle = ink
    }
    y += height
  }
  if (by.length) {
    c.font = signature
    c.fillStyle = accent
    c.textAlign = dark ? 'center' : paper ? 'right' : 'left'
    by.forEach((s, i) =>
      c.fillText(
        (i ? '' : '— ') + s,
        dark ? 240 : paper ? 432 : 48,
        y + 27 + i * 23,
        width,
      ),
    )
  }
  if (count > 1) {
    c.textAlign = 'right'
    c.fillStyle = dark ? '#ffe5ab' : paper ? '#885044' : '#fff4d8'
    c.font = 'bold 12px Consolas, monospace'
    c.fillText(page + 1 + ' / ' + count, 442, paper ? h - 42 : h - 15)
  }
  return count
}
