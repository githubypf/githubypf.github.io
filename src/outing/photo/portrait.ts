import { sprite } from '../print'

// Use Buddy's actual layout and paint order so that the wardrobe and the
// printable portrait share one set of positions, including tilted hats.
export async function portrait(root: HTMLElement) {
  const box = root.getBoundingClientRect()
  const art = root.querySelectorAll<HTMLCanvasElement | SVGSVGElement>(
    'canvas,svg',
  )
  const layers = await Promise.all(
    Array.from(art, async (el) => {
      const rect = el.getBoundingClientRect()
      const css = getComputedStyle(el)
      return {
        x: rect.left + rect.width / 2 - box.left,
        y: rect.top + rect.height / 2 - box.top,
        w: parseFloat(css.width),
        h: parseFloat(css.height),
        rotation:
          css.transform === 'none'
            ? null
            : new DOMMatrixReadOnly(css.transform),
        image: el instanceof HTMLCanvasElement ? el : await sprite(el),
      }
    }),
  )

  return (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
  ) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width / box.width, width / box.width)
    for (const layer of layers) {
      ctx.save()
      ctx.translate(layer.x, layer.y)
      const m = layer.rotation
      if (m) ctx.transform(m.a, m.b, m.c, m.d, 0, 0)
      ctx.drawImage(layer.image, -layer.w / 2, -layer.h / 2, layer.w, layer.h)
      ctx.restore()
    }
    ctx.restore()
  }
}

export type Portrait = Awaited<ReturnType<typeof portrait>>
