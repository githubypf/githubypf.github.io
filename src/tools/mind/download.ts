// The SVG is the entire diagram, without the editor's pan and zoom wrapper.
function vector(drawing: SVGSVGElement) {
  const copy = drawing.cloneNode(true) as SVGSVGElement
  for (const element of copy.querySelectorAll('[tabindex]')) {
    element.removeAttribute('tabindex')
    element.removeAttribute('role')
    element.removeAttribute('aria-expanded')
  }
  const paper = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  paper.setAttribute('width', '100%')
  paper.setAttribute('height', '100%')
  paper.setAttribute('fill', '#ffffff')
  copy.prepend(paper)
  return new Blob([new XMLSerializer().serializeToString(copy)], {
    type: 'image/svg+xml;charset=utf-8',
  })
}

async function raster(svg: Blob, width: number, height: number) {
  // Avoid the canvas size and memory limits on mobile browsers.
  const ratio = Math.min(
    3,
    8192 / Math.max(width, height),
    Math.sqrt(14000000 / (width * height)),
  )
  if (ratio < 0.6) throw new Error('Use SVG for large maps')
  const image = new Image()
  const url = URL.createObjectURL(svg)
  try {
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))),
        'image/png',
      )
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function download(
  drawing: SVGSVGElement,
  format: 'png' | 'svg',
  name = '思维导图',
) {
  const svg = vector(drawing)
  const { width, height } = drawing.viewBox.baseVal
  const blob = format === 'png' ? await raster(svg, width, height) : svg
  saveFile(blob, format, name)
}

export function saveFile(
  blob: Blob,
  format: 'png' | 'svg' | 'md',
  name = '思维导图',
) {
  const link = document.createElement('a')
  link.download = name + '.' + format
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
