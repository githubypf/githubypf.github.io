import { ref, shallowRef, type Directive, type Component } from 'vue'
export type Entry = {
  label: string
  icon?: Component
  action?: () => unknown
  children?: Entry[]
  line?: boolean
  hint?: string
  checked?: boolean
}
export const popup = shallowRef<{ x: number; y: number; items: Entry[] }>()
export const notice = ref('')
let timeout: number
export function toast(text: string) {
  clearTimeout(timeout)
  notice.value = text
  timeout = window.setTimeout(() => (notice.value = ''), 2200)
}
export async function copyLink(link: string) {
  try {
    await navigator.clipboard.writeText(link)
    toast('链接已复制')
  } catch {
    window.prompt('复制链接', link)
  }
}
type Factory = () => Entry[]
type Target = HTMLElement & { items: Factory; clearHold: () => void }
// The directive lives only on custom surfaces, never on a whole application window.
export const vContext: Directive<Target, Factory> = {
  mounted(el, binding) {
    el.items = binding.value
    let timer: number,
      blockedUntil = 0
    let held = false
    const cancel = (el.clearHold = () => clearTimeout(timer))
    el.addEventListener(
      'touchend',
      (e) => {
        if (held && e.cancelable) e.preventDefault()
        held = false
      },
      { passive: false },
    )
    function open(x: number, y: number) {
      cancel()
      const items = el.items()
      if (items.length) popup.value = { x, y, items }
    }
    el.addEventListener('contextmenu', (e) => {
      if (e.shiftKey) return
      e.preventDefault()
      e.stopPropagation()
      if (Date.now() < blockedUntil) return
      const rect = el.getBoundingClientRect()
      open(e.clientX || rect.left + 20, e.clientY || rect.top + 16)
    })
    el.addEventListener('pointerdown', (e) => {
      cancel()
      held = false
      if (e.pointerType !== 'touch' || !e.isPrimary) return
      const { clientX: x, clientY: y } = e
      timer = window.setTimeout(() => {
        held = true
        blockedUntil = Date.now() + 1000
        open(x, y)
      }, 480)
      el.onpointermove = (p) => {
        if (Math.hypot(p.clientX - x, p.clientY - y) > 10) cancel()
      }
    })
    for (const event of ['pointerup', 'pointercancel', 'pointerleave'])
      el.addEventListener(event, cancel)
    el.addEventListener(
      'click',
      (e) => {
        if (held && Date.now() < blockedUntil) {
          e.stopImmediatePropagation()
          e.preventDefault()
          blockedUntil = 0
        }
      },
      true,
    )
  },
  updated(el, binding) {
    el.items = binding.value
  },
  beforeUnmount(el) {
    el.clearHold()
  },
}
