import { createWorker, OEM, PSM } from 'tesseract.js'
import type { Request, Response } from './recognition'

function report(message: string, percent: number) {
  self.postMessage({ kind: 'progress', message, percent } satisfies Response)
}

self.onmessage = async ({
  data: { language, dir, sparse, image },
}: MessageEvent<Request>) => {
  let ready = false
  function fail() {
    const text = ready
      ? '图片无法识别，请换一张清晰图片。'
      : '识别引擎加载失败，请检查网络后重试。'
    self.postMessage({ kind: 'error', text } satisfies Response)
  }
  try {
    const engine = await createWorker(language, OEM.LSTM_ONLY, {
      workerPath: dir + 'worker.min.js',
      workerBlobURL: false,
      langPath: dir,
      corePath: dir,
      cachePath: 'ypf-ocr-v7',
      errorHandler: fail,
      logger({ status, progress }) {
        if (status === 'loading language traineddata')
          report('加载语言包', 15 + Math.round(progress * 19))
        else if (status === 'initializing api') report('准备文字识别', 35)
        else if (status === 'recognizing text')
          report('正在识别', 40 + Math.round(59 * progress))
      },
    })
    ready = true
    await engine.setParameters({
      tessedit_pageseg_mode: sparse ? PSM.SPARSE_TEXT : PSM.SINGLE_BLOCK,
      user_defined_dpi: '200',
    })
    const { data } = await engine.recognize(image)
    const text = data.text
      .trim()
      .replace(
        /([\p{Script=Han}，。！？、；：]) +(?=[\p{Script=Han}，。！？、；：])/gu,
        '$1',
      )
    self.postMessage({ kind: 'result', text } satisfies Response)
  } catch {
    fail()
  }
}
