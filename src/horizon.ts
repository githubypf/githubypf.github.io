export const home = 'https://thysrael.github.io/Horizon/'
export const feed = home + 'feed-zh.xml'
export interface Story {
  title: string
  category: string
  url: string
  source: string
  score: string
  summary: string
  context: string[]
}
export interface Edition {
  date: string
  url: string
  stories: Story[]
}
const clean = (el: Element | null) =>
  el?.textContent?.replace(/\s+/g, ' ').trim() || ''
function external(raw: string | null) {
  if (!raw) return
  try {
    const u = new URL(raw)
    if (['https:', 'http:'].includes(u.protocol) && !u.username && !u.password)
      return u
  } catch {
    return
  }
}
// Atom contains an HTML table of contents and sections. Read only the
// sections in an inert template. Never insert remote markup into Vue's DOM.
function readStories(html: string) {
  const template = document.createElement('template')
  template.innerHTML = html
  const stories: Story[] = []
  let category = '资讯'
  for (const node of template.content.querySelectorAll('h2,h3')) {
    if (node.tagName === 'H2') {
      category = clean(node) || '资讯'
      continue
    }
    const a = node.querySelector('a[href]')
    const url = external(a?.getAttribute('href') || null)
    const title = clean(a)
    if (!url || !title) continue
    const score = clean(node).match(/(\d+(?:\.\d+)?)\s*\/\s*10\s*$/)?.[1] || ''
    const paragraphs: string[] = []
    let next = node.nextElementSibling
    while (next && !next.matches('hr,h2,h3')) {
      if (next.matches('p') && clean(next)) paragraphs.push(clean(next))
      next = next.nextElementSibling
    }
    const summary = paragraphs.shift() || ''
    const context = paragraphs.filter(
      (text) => text.startsWith('「') || text.startsWith('【'),
    )
    stories.push({
      title,
      url: url.href,
      source: url.hostname.replace(/^www\./, ''),
      category,
      score,
      summary,
      context,
    })
  }
  return stories
}
export function parseFeed(xml: string) {
  if (xml.length > 3000000 || /<!DOCTYPE/i.test(xml))
    throw Error('订阅格式异常')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const editions: Edition[] = []
  for (const entry of doc.querySelectorAll('feed > entry')) {
    const date = clean(entry.querySelector('updated')).slice(0, 10)
    const url = external(
      entry.querySelector('link')?.getAttribute('href') || null,
    )
    if (!url?.href.startsWith(home) || !/^\d{4}-\d{2}-\d{2}$/.test(date))
      continue
    const stories = readStories(
      entry.querySelector('content')?.textContent || '',
    )
    if (stories.length) editions.push({ date, url: url.href, stories })
  }
  if (!editions.length) throw Error('暂无可用的新闻')
  return editions.sort((a, b) => b.date.localeCompare(a.date))
}
const cacheKey = 'ypf-horizon-zh'
export function cached() {
  try {
    const raw = localStorage.getItem(cacheKey)
    if (raw) return parseFeed(raw)
  } catch {
    /* Invalid cache is replaced by the next successful request. */
  }
  return []
}
export async function fetchNews(signal: AbortSignal) {
  const response = await fetch(feed, {
    signal,
    cache: 'no-cache',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw Error('无法读取 Horizon')
  const xml = await response.text()
  const editions = parseFeed(xml)
  try {
    localStorage.setItem(cacheKey, xml)
  } catch {
    /* Reading works without persistent storage. */
  }
  return editions
}
