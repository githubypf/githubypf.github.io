import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'

// The OCR worker resolves its language packs and WASM variants by filename.
// Serve the same allowlist in dev and production, without bundling it into the desktop.
function ocrFiles(): Plugin {
  const files = new Map<string, string>()
  function add(name: string, path: string) {
    files.set('ocr-v7/' + name, resolve('node_modules', path, name))
  }
  add('worker.min.js', 'tesseract.js/dist')
  add('worker.min.js.LICENSE.txt', 'tesseract.js/dist')
  for (const simd of ['', 'simd-', 'relaxedsimd-'])
    add('tesseract-core-' + simd + 'lstm.wasm.js', 'tesseract.js-core')
  for (const lang of ['eng', 'chi_sim'])
    add(
      lang + '.traineddata.gz',
      '@tesseract.js-data/' + lang + '/4.0.0_best_int',
    )
  return {
    name: 'local-ocr-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const key = req.url?.split('?')[0].slice(1) || ''
        const path = files.get(key)
        if (!path) return next()
        res.setHeader(
          'Content-Type',
          key.endsWith('.js')
            ? 'text/javascript'
            : key.endsWith('.gz')
              ? 'application/gzip'
              : 'text/plain',
        )
        res.end(readFileSync(path))
      })
    },
    generateBundle() {
      for (const [fileName, path] of files)
        this.emitFile({ type: 'asset', fileName, source: readFileSync(path) })
    },
  }
}
export default defineConfig({
  plugins: [vue(), ocrFiles()],
  optimizeDeps: { include: ['tesseract.js', 'pdf-lib'] },
  base: './',
  build: {
    rollupOptions: { input: { index: 'index.html', player: 'player.html' } },
  },
})
