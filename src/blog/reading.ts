import { onBeforeUnmount, onMounted, reactive, ref, watch, type Ref } from 'vue'

const key = 'ypf-reading-v1'
type Bookmark = { percent: number; updated: number; finished: boolean }
type Post = { slug: string }

export function useReading(
  panel: Ref<HTMLElement | undefined>,
  current: Ref<Post | undefined>,
  posts: Post[],
) {
  const marks = reactive<Record<string, Bookmark>>({})
  const size = ref(17)
  const progress = ref(0)
  const temporary = ref(false)
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    if ([15, 17, 19, 21].includes(saved?.size)) size.value = saved.size
    for (const { slug } of posts) {
      const m = saved?.marks?.[slug]
      if (
        m &&
        Number.isFinite(m.updated) &&
        Number.isInteger(m.percent) &&
        m.percent >= 0 &&
        m.percent <= 100
      ) {
        marks[slug] = {
          percent: m.percent,
          updated: m.updated,
          finished: m.finished === true,
        }
      }
    }
  } catch {
    temporary.value = true
  }
  let pending: number | undefined
  function flush() {
    if (pending === undefined) return
    clearTimeout(pending)
    pending = undefined
    try {
      localStorage.setItem(key, JSON.stringify({ size: size.value, marks }))
    } catch {
      temporary.value = true
    }
  }
  function save() {
    clearTimeout(pending)
    pending = window.setTimeout(flush, 200)
  }
  function record(percent: number) {
    const slug = current.value?.slug
    if (!slug) return
    progress.value = percent
    marks[slug] = {
      percent,
      updated: Date.now(),
      finished: percent === 100 || !!marks[slug]?.finished,
    }
    save()
  }
  let viewport: HTMLElement
  let observer: ResizeObserver
  function measure() {
    if (!current.value || !viewport.clientHeight) return
    const range = viewport.scrollHeight - viewport.clientHeight
    if (range <= 0) return
    const percent =
      range - viewport.scrollTop <= 1
        ? 100
        : Math.max(
            0,
            Math.min(99, Math.round((viewport.scrollTop / range) * 100)),
          )
    if (percent !== progress.value) record(percent)
  }
  // The desktop window owns the scroll position. Keep the same fraction
  // across a resize or font change, and start finished articles at the top.
  function restore() {
    if (!current.value || !viewport.clientHeight) return
    viewport.scrollTop =
      ((viewport.scrollHeight - viewport.clientHeight) * progress.value) / 100
  }
  function show() {
    flush()
    const mark = current.value && marks[current.value.slug]
    progress.value = mark && !mark.finished ? mark.percent : 0
    if (current.value) restore()
    else viewport.scrollTop = 0
  }
  watch(current, show, { flush: 'post' })
  watch(
    size,
    () => {
      save()
      restore()
    },
    { flush: 'post' },
  )
  onMounted(() => {
    viewport = panel.value!.parentElement!
    viewport.addEventListener('scroll', measure, { passive: true })
    observer = new ResizeObserver(restore)
    observer.observe(viewport)
    window.addEventListener('pagehide', flush)
    show()
  })
  onBeforeUnmount(() => {
    flush()
    viewport.removeEventListener('scroll', measure)
    observer.disconnect()
    window.removeEventListener('pagehide', flush)
  })
  return {
    marks,
    size,
    progress,
    temporary,
    finish: () => record(100),
    top: () => viewport.scrollTo(0, 0),
  }
}
