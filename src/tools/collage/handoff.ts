import { shallowRef } from 'vue'
import { openTool } from '../../system'

export type AlbumPhoto = { name: string; url: string }
export const limit = 12
export const requests = shallowRef<AlbumPhoto[][]>([])

export function sendToCollage(photos: AlbumPhoto[]) {
  requests.value = [...requests.value, photos]
  openTool('collage')
}
