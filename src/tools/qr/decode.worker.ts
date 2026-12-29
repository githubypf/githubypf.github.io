import jsQR from 'jsqr'

self.onmessage = ({ data }: MessageEvent<ImageData>) => {
  const result = jsQR(data.data, data.width, data.height, {
    inversionAttempts: 'attemptBoth',
  })
  self.postMessage(result?.data ?? null)
}
