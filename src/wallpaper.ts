import { ref } from 'vue'
import { prefs } from './system'
import { toast } from './context'
export const picture = ref('')
// Other tabs can reread IndexedDB without sending the image itself.
const revisionKey = 'ypf-wallpaper-revision'
function syncPicture(event: StorageEvent) {
  if (event.key === revisionKey) readPicture()
}
window.addEventListener('storage', syncPicture)
if (import.meta.hot)
  import.meta.hot.dispose(() =>
    window.removeEventListener('storage', syncPicture),
  )
function set(file?: Blob) {
  if (picture.value) URL.revokeObjectURL(picture.value)
  picture.value = file ? URL.createObjectURL(file) : ''
}
// Save the original blob locally, outside the small localStorage quota.
function store(file?: Blob | null) {
  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('ypf-images', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('pictures')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction(
        'pictures',
        file === undefined ? 'readonly' : 'readwrite',
      )
      const images = tx.objectStore('pictures')
      const op =
        file === undefined
          ? images.get('wall')
          : file
            ? images.put(file, 'wall')
            : images.delete('wall')
      tx.oncomplete = () => {
        set(file === undefined ? op.result : file || undefined)
        db.close()
        if (file !== undefined) {
          try {
            localStorage.setItem(revisionKey, String(Date.now()))
          } catch {
            /* The picture is already stored in IndexedDB. */
          }
        }
        resolve()
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
function readPicture() {
  store().catch(() => {
    if (prefs.wall === 3) toast('未能读取本机壁纸')
  })
}
readPicture()
export async function setWallpaper(blob: Blob) {
  await store(blob)
  prefs.wall = 3
}
export async function upload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (
    !['image/jpeg', 'image/webp', 'image/png'].includes(file.type) ||
    file.size > 15 * 1024 * 1024
  ) {
    toast('请选择 15 MB 以内的 PNG、JPG 或 WebP 图片')
    return
  }
  try {
    const img = await createImageBitmap(file)
    img.close()
    await setWallpaper(file)
  } catch {
    toast('图片无法读取或保存，请更换图片')
  }
}
export async function removePicture() {
  try {
    await store(null)
    if (prefs.wall === 3) prefs.wall = 0
  } catch {
    toast('无法移除本机图片')
  }
}
