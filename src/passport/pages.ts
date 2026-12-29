import { ref } from 'vue'
import { openApp } from '../system'

export const pages = ['stamps', 'records', 'tickets'] as const
export type Page = (typeof pages)[number]
export const currentPage = ref<Page>('stamps')
export function openBook(id: Page) {
  currentPage.value = id
  openApp('treasure')
}
