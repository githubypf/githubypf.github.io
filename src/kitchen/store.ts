import { ref } from 'vue'
import { kitchenKey, restore } from './recipes'

// Keep the cookbook available to the wardrobe even while the kitchen is closed.
export const book = ref(restore(null))
export const warning = ref(false)
function read() {
  try {
    book.value = restore(localStorage.getItem(kitchenKey))
    warning.value = false
  } catch {
    warning.value = true
  }
}
export function save() {
  try {
    localStorage.setItem(kitchenKey, JSON.stringify(book.value))
    warning.value = false
  } catch {
    warning.value = true
  }
}
function sync(e: StorageEvent) {
  if (e.key === null || e.key === kitchenKey) read()
}
read()
window.addEventListener('storage', sync)
if (import.meta.hot)
  import.meta.hot.dispose(() => window.removeEventListener('storage', sync))
