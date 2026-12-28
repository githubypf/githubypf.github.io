export default class Pixelit {
  constructor(options: {
    from: HTMLCanvasElement
    to: HTMLCanvasElement
    palette?: number[][]
    scale: number
  })
  pixelate(): this
  convertPalette(): this
  convertGrayscale(): this
}
