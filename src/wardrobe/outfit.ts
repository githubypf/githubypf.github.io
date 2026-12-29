import { reactive, ref } from 'vue'
import type { Species } from '../outing/trip'

const key = 'ypf-wardrobe-v1'
const slots = [
  ['post', 'bird', 'lantern'],
  ['bow', 'scarf', 'fish', 'chef'],
  ['flower', 'star', 'frog'],
]

// Each species has room for a companion or bag, a collar and a hairpiece.
function fit(ids: string[]) {
  return slots
    .map((group) => ids.find((id) => group.includes(id)) ?? '')
    .filter(Boolean)
}
export const looks = reactive<Record<Species, string[]>>({ cat: [], dog: [] })
export const transient = ref(false)
export const previewGift = ref('')
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '{}')
    for (const pet of ['cat', 'dog'] as const) {
      looks[pet] = Array.isArray(data?.[pet]) ? fit(data[pet]) : []
    }
  } catch {
    transient.value = true
  }
}
read()
window.addEventListener('storage', (e) => {
  if (e.key === key || !e.key) read()
})
export function tryOn(pet: Species, id: string) {
  return fit([id, ...looks[pet]])
}
export function wear(pet: Species, id: string) {
  looks[pet] = looks[pet].includes(id)
    ? looks[pet].filter((item) => item !== id)
    : tryOn(pet, id)
  try {
    localStorage.setItem(key, JSON.stringify(looks))
    transient.value = false
  } catch {
    transient.value = true
  }
}
