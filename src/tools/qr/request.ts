import { shallowRef } from 'vue'
import { openTool } from '../../system'

export const incoming = shallowRef<{ url: string }>()
export function showQR(url: string) {
  incoming.value = { url }
  openTool('qr')
}
