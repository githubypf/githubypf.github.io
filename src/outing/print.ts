// Serialize only our own vector sprites. Names and captions stay plain canvas text.
export async function sprite(el: SVGSVGElement) {
  const copy = el.cloneNode(true) as SVGSVGElement
  const box = el.viewBox.baseVal
  copy.setAttribute('width', String(box.width * 4))
  copy.setAttribute('height', String(box.height * 4))
  const image = new Image()
  const xml = new XMLSerializer().serializeToString(copy)
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  await image.decode()
  return image
}

export function download(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a')
  link.download = filename + '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
