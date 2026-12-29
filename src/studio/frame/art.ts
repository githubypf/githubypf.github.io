// All lettering and photographs stay on local canvases.
export const papers = [
  ['奶油', '#fffcf2', '#484052'],
  ['樱花', '#ffdada', '#713c55'],
  ['杏子', '#ffe6ad', '#6a4432'],
  ['薄荷', '#c4eddf', '#255158'],
  ['丁香', '#e3dcff', '#534274'],
  ['深海', '#273758', '#fff2d6'],
]

function surface(width: number, height: number) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  return c.getContext('2d')!
}

const colors: Record<string, string> = {
  K: '#382b45',
  W: '#fffcf4',
  R: '#ee536a',
  P: '#ff9caa',
  Y: '#ffd356',
  O: '#f89446',
  B: '#996055',
  G: '#52ba7d',
  V: '#9a80de',
  C: '#a0e9fa',
}
function pixel(rows: string[]) {
  const ctx = surface(20, 20)
  const ox = Math.floor((20 - rows[0].length) / 2),
    oy = Math.floor((20 - rows.length) / 2)
  // A white cut-paper edge remains legible on dark photos.
  for (const border of [true, false]) {
    rows.forEach((row, y) =>
      [...row].forEach((ink, x) => {
        if (!colors[ink]) return
        ctx.fillStyle = border ? colors.W : colors[ink]
        if (border) ctx.fillRect(ox + x - 1, oy + y - 1, 3, 3)
        else ctx.fillRect(ox + x, oy + y, 1, 1)
      }),
    )
  }
  return ctx.canvas
}
const heart = pixel([
  '..KKK...KKK..',
  '.KPPPK.KRRRK.',
  'KPWPPPKRRRRRK',
  'KPWRRRRRRRRRK',
  'KPRRRRRRRRRRK',
  '.KRRRRRRRRBK.',
  '..KRRRRRRBK..',
  '...KRRRRBK...',
  '....KRRBK....',
  '.....KBK.....',
  '......K......',
])
const star = pixel([
  '......K......',
  '.....KYK.....',
  '.....KYK.....',
  '....KWYYK....',
  'KKKKYYYYYKKKK',
  'KYWWYYYYYYYYK',
  '.KYYYYYYYYOK.',
  '..KYYYYYYOK..',
  '...KYYYYYK...',
  '..KYYYKYYOK..',
  '..KYYK.KYOK..',
  '..KYK...KOK..',
  '..KK.....KK..',
])
const kitty = pixel([
  '.KK.........KK.',
  '.KYK.......KYK.',
  '.KPOKKKKKKKOPK.',
  '.KPOOYBOBOOOPK.',
  'KOYYYYBOBYYYYOK',
  'KOYYYYYYYYYYYOK',
  'KOYYKYYYYYKYYOK',
  'KOYYKYWKWYKYYOK',
  'KOPPWWWWWWWPPWK',
  'KOWWWWKWKWWWWWK',
  '.KOWWWWWWWWWWK.',
  '..KKKKKKKKKKK..',
])
const paw = pixel([
  '....KK.KK....',
  '...KPPKPPK...',
  '.KKKPPKPPKKK.',
  'KPPKKK.KKKPPK',
  'KPPK.....KPPK',
  '.KK..KKK..KK.',
  '....KPPPK....',
  '...KPPPPPK...',
  '..KPPPPPPPK..',
  '..KPPPPPPPK..',
  '...KKKKKKK...',
])
const flower = pixel([
  '.....KKKK.....',
  '....KWWWWK....',
  '....KWWWWK....',
  '.KKKKWWWWKKKK.',
  'KWWWWKKKKWWWWK',
  'KWWWKYYYYKWWWK',
  'KWWWKYYOOKWWWK',
  '.KKKWKKKKWKKK.',
  '..KWWWWWWWWK..',
  '..KWWWKKWWWK..',
  '...KKK..KKK...',
])
const berry = pixel([
  '.....KK.....',
  '..KKKGGKKK..',
  '..KGGGGGGK..',
  '.KKRGGGRRKK.',
  'KPRRYRRRYRRK',
  'KPYRRRYRRRRK',
  'KPRRYRRRYRRK',
  '.KRRRRYRRRK.',
  '.KRYRRRRYRK.',
  '..KRRYRRRK..',
  '...KRRRRK...',
  '....KKKK....',
])
const moon = pixel([
  '....KKKK....',
  '..KKYYK.....',
  '.KYYWK......',
  '.KYWYK......',
  'KYYYYK......',
  'KYYYYYK.....',
  'KYYYYYYKK.KK',
  '.KYYYYYYYKYK',
  '.KOYYYYYYYK.',
  '..KOOYYYYK..',
  '...KKOOKK...',
  '.....KK.....',
])
export const decals = [
  { label: '不贴', main: null, small: null },
  { label: '橘猫', main: kitty, small: paw },
  { label: '草莓', main: berry, small: heart },
  { label: '小花', main: flower, small: flower },
  { label: '星月', main: moon, small: star },
  { label: '爱心', main: heart, small: heart },
].map((item) => ({ ...item, icon: item.main?.toDataURL() }))

export function seaside() {
  const ctx = surface(204, 166)
  function box(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function gradient(y: number, h: number, a: string, b: string) {
    const fill = ctx.createLinearGradient(0, y, 0, y + h)
    fill.addColorStop(0, a)
    fill.addColorStop(1, b)
    ctx.fillStyle = fill
    ctx.fillRect(0, y, 204, h)
  }
  gradient(0, 84, '#69c4e6', '#fff0bd')
  box('#fffad9', 133, 21, 16, 24)
  box('#fffad9', 129, 25, 24, 16)
  box('#fffad9', 131, 23, 20, 20)
  for (const [x, y] of [
    [-8, 20],
    [23, 28],
    [69, 10],
    [102, 43],
    [150, 18],
    [177, 36],
  ]) {
    box('#fffcf3', x, y, 34, 6)
    box('#fffcf3', x + 6, y - 5, 21, 8)
    box('#fffcf3', x + 11, y - 9, 11, 8)
    box('#fff1da', x + 4, y + 4, 38, 3)
  }
  for (const [x, y] of [
    [78, 35],
    [96, 26],
    [105, 35],
    [57, 46],
  ]) {
    box('#435379', x, y, 3, 1)
    box('#435379', x + 3, y + 1, 3, 1)
    box('#435379', x + 6, y, 3, 1)
  }
  for (let x = 0; x < 204; x += 3) {
    const h = Math.max(
      0,
      Math.round((Math.abs(x - 108) - 18) * 0.37 + 3 * Math.sin(x * 0.18)),
    )
    box('#78aec4', x, 83 - h, 3, h + 1)
    box('#478da7', x, 85 - Math.floor(h * 0.72), 3, h)
  }
  // Cottages tucked into the far shore.
  for (const [x, y] of [
    [19, 68],
    [28, 70],
    [36, 73],
    [48, 75],
    [157, 76],
    [168, 72],
    [179, 67],
  ]) {
    box('#ffd193', x, y, 8, 83 - y)
    box('#c06652', x - 1, y, 10, 2)
    box('#ed896b', x + 1, y - 2, 6, 2)
    box('#476584', x + 2, y + 3, 2, 2)
    box('#f9efce', x + 6, y + 3, 2, 2)
  }
  gradient(83, 83, '#6ddeda', '#1e6fa5')
  for (let n = 0; n < 118; n++) {
    box(
      n % 3 ? '#acede0' : '#358faf',
      (n * 67) % 204,
      84 + ((n * 19) % 59),
      2 + (n % 9),
      1,
    )
    if (n % 2)
      box(
        '#fff5cc',
        Math.round(138 + Math.cos(n) * (6 + n * 0.14)),
        84 + (n % 50),
        (n % 6) + 1,
        1,
      )
  }
  // Little red ferry
  box('#364766', 102, 92, 24, 3)
  box('#f66d5a', 104, 94, 20, 3)
  box('#fff6de', 106, 86, 16, 6)
  box('#f4654f', 105, 84, 17, 2)
  box('#425475', 113, 79, 4, 5)
  box('#fa9b65', 113, 78, 4, 2)
  for (let x = 108; x < 121; x += 4) box('#4385a5', x, 88, 2, 2)
  box('#ecffef', 96, 97, 35, 1)
  // Rail, fishing lookout and a cat in the sun
  for (const x of [25, 103, 170]) {
    box('#353652', x, 112, 8, 56)
    box('#c37e60', x + 1, 113, 5, 50)
    box('#f6b56c', x, 111, 8, 2)
  }
  box('#453650', 0, 118, 204, 8)
  box('#9b5b54', 0, 119, 204, 5)
  box('#ffc17f', 0, 118, 204, 2)
  for (const x of [28, 106, 173]) box('#60364e', x, 120, 2, 2)
  box('#493349', 67, 99, 20, 19)
  box('#493349', 65, 110, 24, 9)
  box('#f28645', 69, 100, 16, 17)
  box('#ffbb5c', 72, 102, 13, 15)
  box('#ffbf62', 67, 112, 20, 5)
  box('#d36a37', 67, 114, 5, 2)
  box('#d36a37', 69, 109, 6, 2)
  box('#f39647', 83, 108, 2, 5)
  box('#4b3243', 87, 113, 9, 6)
  box('#4b3243', 92, 115, 6, 16)
  box('#4b3243', 94, 127, 8, 6)
  box('#4b3243', 99, 124, 5, 7)
  box('#ffae52', 85, 114, 10, 4)
  box('#ffae52', 93, 117, 4, 13)
  box('#ce7036', 93, 121, 4, 2)
  box('#ce7036', 93, 125, 4, 2)
  box('#ffae52', 95, 128, 6, 4)
  box('#fff4cf', 100, 125, 3, 5)
  for (const x of [66, 83]) {
    box('#4b3243', x, 76, 5, 12)
    box('#4b3243', x === 66 ? x + 3 : x - 4, 80, 6, 6)
    box('#ff9f4d', x + 1, 78, 3, 9)
    box('#ffad50', x === 66 ? x + 2 : x - 2, 82, 5, 4)
  }
  box('#4b3243', 64, 86, 26, 15)
  box('#4b3243', 67, 83, 20, 20)
  box('#ffad50', 66, 87, 22, 12)
  box('#ffc766', 68, 85, 18, 16)
  for (const x of [71, 76, 81]) box('#ce7036', x, 85, 2, 5)
  box('#ffcc84', 70, 96, 13, 5)
  box('#fff4ce', 86, 93, 2, 6)
  box('#fff4ce', 84, 98, 2, 3)
  box('#e64d4b', 69, 102, 18, 3)
  box('#ffd875', 84, 104, 3, 3)
  for (let x = 0; x < 204; x += 3) {
    const h = Math.round(17 + Math.abs(x - 95) * 0.33 + 4 * Math.sin(x * 0.19))
    box('#21565e', x, 166 - h, 3, h)
    box('#57a75b', x, 168 - h, 3, 6)
  }
  for (let i = 0; i < 104; i++) {
    const x = (i * 47) % 204,
      y =
        150 -
        Math.floor(Math.abs(x - 95) * 0.32) +
        Math.floor(12 + 12 * Math.sin(i * 23.16))
    box('#329070', x, y + 1, 2, 10)
    box('#81c863', x - 3, y + 4, 5, 2)
    if (i % 3 === 0) continue
    const petal = ['#fff5cf', '#ff968a', '#ffc658', '#ffefea'][i % 4]
    box(petal, x - 2, y - 1, 5, 3)
    box(petal, x - 1, y - 2, 3, 5)
    box('#f69c55', x, y, 1, 1)
  }
  return ctx.canvas
}
