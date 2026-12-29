import { ref } from 'vue'

// In-memory only. The card editor consumes this after mount or a new selection.
export const excerpt = ref<{ text: string; author: string }>()
export function seedCard(text: string, author: string) {
  if (text.trim()) excerpt.value = { text: text.trim(), author: author.trim() }
}
