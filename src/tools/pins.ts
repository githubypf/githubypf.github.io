import { onMounted, onBeforeUnmount, reactive } from 'vue'
import { toast } from '../context'

// Each star has its own timestamp, so two open tabs can pin different tools independently.
const prefix = 'ypf-tool-pin-v1:'

export function useToolPins(ids: string[]) {
  const pins = reactive(new Map<string, number>())

  function sync(event?: StorageEvent) {
    if (event?.key != null && !event.key.startsWith(prefix)) return
    try {
      for (const id of ids) {
        const key = prefix + id
        if (event?.key && event.key !== key) continue
        const time = Number(localStorage.getItem(key))
        if (Number.isSafeInteger(time) && time > 0) pins.set(id, time)
        else pins.delete(id)
      }
    } catch {
      // Private browsing may disable storage. Stars still work in the open toolbox.
    }
  }

  function togglePin(id: string) {
    const time = pins.has(id) ? 0 : Date.now()
    if (time) pins.set(id, time)
    else pins.delete(id)
    try {
      if (time) localStorage.setItem(prefix + id, String(time))
      else localStorage.removeItem(prefix + id)
    } catch {
      toast('无法保存星标，更改仅在本次打开工具箱时有效。')
    }
  }

  sync()
  onMounted(() => window.addEventListener('storage', sync))
  onBeforeUnmount(() => window.removeEventListener('storage', sync))
  return { pins, togglePin }
}
