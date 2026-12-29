export type Language = 'chi_sim+eng' | 'chi_sim' | 'eng'
type Report = (message: string, percent: number) => void
export type Request = {
  image: Blob
  language: Language
  sparse: boolean
  dir: string
}
export type Response =
  | { kind: 'progress'; message: string; percent: number }
  | { kind: 'result' | 'error'; text: string }

// Own the worker from the start, including Tesseract's asynchronous model setup.
// Closing the tool or pressing cancel also stops a pending model download.
export function recognize(
  image: HTMLCanvasElement,
  language: Language,
  sparse: boolean,
  report: Report,
) {
  const worker = new Worker(new URL('./scan.worker.ts', import.meta.url), {
    type: 'module',
  })
  let stopped = false
  let rejectJob: (reason: Error) => void
  function stop(reason = '已取消识别') {
    if (!stopped) rejectJob(new Error(reason))
  }
  const timer = window.setTimeout(
    () => stop('识别超时，请检查网络或框选较小区域。'),
    120000,
  )
  const result = new Promise<string>((resolve, reject) => {
    rejectJob = reject
    report('准备识别引擎', 4)
    worker.onerror = () => stop('识别引擎加载失败，请检查网络后重试。')
    worker.onmessage = ({ data }: MessageEvent<Response>) => {
      if (data.kind === 'progress') report(data.message, data.percent)
      else if (data.kind === 'error') stop(data.text)
      else resolve(data.text)
    }
    const dir = new URL('./ocr-v7/', document.baseURI).href
    image.toBlob((blob) => {
      if (stopped) return
      if (!blob) return stop('图片读取失败，请换一张图片。')
      worker.postMessage({
        image: blob,
        language,
        sparse,
        dir,
      } satisfies Request)
    })
  }).finally(() => {
    stopped = true
    clearTimeout(timer)
    worker.terminate()
  })
  return { result, stop }
}
