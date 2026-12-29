export type Format = 'webp' | 'jpeg'
export const maxEdge = 4096
export const limits = '单张不超过 30 MB、3200 万像素'
const tooLarge = '图片太大了，' + limits + '，单边不超过 16384 px。'

export async function inspect(file: File) {
  if (!file.size) throw new Error('这个文件是空的，请换一张。')
  if (file.size > 30 * 1024 * 1024) throw new Error(tooLarge)
  // Check the bytes before assigning a local URL to an image element.
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const matches = (at: number, ...bytes: number[]) =>
    bytes.every((b, i) => header[at + i] === b)
  if (
    !matches(0, 255, 216, 255) &&
    !matches(0, 137, 80, 78, 71, 13, 10, 26, 10) &&
    !(matches(0, 82, 73, 70, 70) && matches(8, 87, 69, 66, 80))
  )
    throw new Error('请选择 PNG、JPG 或 WebP 图片。')
}

export function read(file: File) {
  const image = new Image()
  const url = URL.createObjectURL(file)
  const loaded = new Promise<void>((resolve, reject) => {
    image.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = image
      if (w * h > 32_000_000 || Math.max(w, h) > 16384)
        reject(new Error(tooLarge))
      else resolve()
    }
    image.onerror = () =>
      reject(new Error('图片读取失败，请检查文件是否损坏。'))
    image.src = url
  })
  return {
    image,
    url,
    loaded,
    name: file.name,
    size: file.size,
    close() {
      image.removeAttribute('src')
      URL.revokeObjectURL(url)
    },
  }
}

export function dimensions(image: HTMLImageElement, edge: number) {
  const { naturalWidth: w, naturalHeight: h } = image
  const scale = Math.min(1, edge / Math.max(w, h))
  return [
    Math.max(1, Math.round(w * scale)),
    Math.max(1, Math.round(h * scale)),
  ]
}

export async function encode(
  image: HTMLImageElement,
  edge: number,
  quality: number,
  format: Format,
) {
  const canvas = document.createElement('canvas')
  const mime = 'image/' + format
  try {
    const [width, height] = dimensions(image, edge)
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('浏览器暂时无法处理图片，请尝试较小的尺寸。')
    if (format === 'jpeg') {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, mime, quality / 100),
    )
    if (!blob) throw new Error('生成图片失败，请调小长边上限后再试。')
    // Unsupported formats may silently fall back to PNG.
    if (blob.type !== mime)
      throw new Error('当前浏览器不支持这种输出格式，请换一种格式。')
    return blob
  } finally {
    canvas.width = canvas.height = 0
  }
}

export function bytes(size: number) {
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB'
  return (size / 1024 / 1024).toFixed(2) + ' MB'
}
