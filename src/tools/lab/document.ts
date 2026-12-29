export type Snippet = { html: string; css: string; js: string }

// Kept inside the sandbox. Report only display text to the host console.
const consoleBridge = `
(() => {
  let count = 0
  window.addEventListener('message', e => {
    if (e.source === parent && e.data === 'ypf-lab-clear') count = 0
  })
  function report(kind, args) {
    if (++count > 100) return
    const text = args.slice(0, 10).map(value => {
      try {
        return typeof value === 'string' ? value : JSON.stringify(value) ?? String(value)
      } catch {
        return '[无法显示的值]'
      }
    }).join(' ').slice(0, 1200)
    parent.postMessage({channel: 'ypf-lab-log', kind, text}, '*')
  }
  for(const kind of ['log', 'info', 'warn', 'error'])
    console[kind] = (...args) => report(kind, args)
  window.addEventListener('error', e => report('error', [e.message]))
  window.addEventListener('unhandledrejection', e => report('error', [String(e.reason)]))
  document.addEventListener('click', e => {
    if(e.target.closest?.('a')) e.preventDefault()
  }, true)
})()
`

export function page(code: Snippet, preview: boolean) {
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'"
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>我的网页</title>
${preview ? '<script>' + consoleBridge + '</script>' : ''}
<style>
${code.css.replace(/<\/style/gi, '<\\/style')}
</style>
</head>
<body>
${code.html}
<script>
${code.js.replace(/<\/script/gi, '<\\/script')}
</script>
</body>
</html>`
}
export const example: Snippet = {
  html: `<main>
  <div class="sun"></div>
  <small>给今天的自己</small>
  <h1>慢慢来，花会开。</h1>
  <button>换一句</button>
</main>`,
  css: `body {
  margin: 0;
  display: grid;
  min-height: 100vh;
  place-items: center;
  font-family: system-ui, sans-serif;
  color: #17473d;
  background: #d3eee2;
}
main { text-align: center; padding: 18px }
.sun {
  width: 52px;
  height: 52px;
  margin: 0 auto 15px;
  border-radius: 50%;
  background: #ffbc58;
  box-shadow: 0 0 0 7px #fff2ae;
}
h1 { margin: 8px 0 22px; font-size: 23px }
button {
  background: #184c45;
  color: white;
  padding: 8px 22px;
  border: none;
  border-radius: 24px;
  cursor: pointer;
}`,
  js: `const wishes = [
  '慢慢来，花会开。',
  '去窗边看看云吧。',
  '今晚早点睡。'
]
let index = 0
document.querySelector('button').onclick = () => {
  index = (index + 1) % wishes.length
  document.querySelector('h1').textContent = wishes[index]
  console.log(wishes[index])
}
console.log('你好，今天！')`,
}
