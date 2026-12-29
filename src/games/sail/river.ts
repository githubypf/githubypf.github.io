export type Row = { star: number; rocks: number[] }

const palette: Record<string, string> = {
  x: '#2a3551',
  k: '#513c56',
  w: '#ffffed',
  b: '#9adaed',
  r: '#ee5451',
  o: '#ff973b',
  y: '#ffdf40',
  a: '#acaec1',
  v: '#616987',
  m: '#404a6d',
  t: '#176055',
  g: '#249466',
  h: '#87cd4e',
  l: '#cae969',
  p: '#ebac73',
  d: '#aa6152',
}
const boat = [
  '...........x...........',
  '..........xrx..........',
  '.........xwrwx.........',
  '........xwwrwwx........',
  '.......xwwwrwwwx.......',
  'x.....xwwwwbwwwwx.....x',
  'xxx..xwwwwwbwwwwwx..xxx',
  'xwwxxwwwwwwbwwwwwwxxwwx',
  '.xwwwxxwwwwbwwwwxxwwwx.',
  '.xbwwwwxxxwbwxxxwwwwbx.',
  '..xbwwwwwwxxxwwwwwwbx..',
  '...xbwwwxxxwxxxwwwbx...',
  '....xbxxbwwwwwbxxbx....',
  '.....xxxxxxxxxxxxx.....',
]
const star = [
  '.....kkk.....',
  '.....kyk.....',
  '....kywyk....',
  '....kywyk....',
  'kkkkwwwyykkkk',
  'kywwyyyyyyyok',
  '.kyyyyyyyyok.',
  '..kyyyyyyok..',
  '...kyyyyok...',
  '..kyyyoyyok..',
  '..kyookoook..',
  '..kokk.kkok..',
  '..kk.....kk..',
]
const rock = [
  '......xxxxxx......',
  '....xxwaaavvxx....',
  '...xwaaaavvvvmx...',
  '...xaavvvvvvvmx...',
  '..xavvvvvvvmvvxx..',
  '.xvvvvmvmmmmvmmmx.',
  '.xvmmvmammmmmmmmx.',
  'xvmvvmvvvvmmmmmvmx',
  'xmmmmmvvvmmmmmmmmx',
  '.xxxmmmmmmmmmmxxx.',
  '....xxxxxxxxxx....',
]
const tree = [
  '......t......',
  '.....tht.....',
  '.....thgt....',
  '....thhgt....',
  '...thhgggt...',
  '...ttgggtt...',
  '....thggt....',
  '..thhhggggt..',
  '.thhhgggggtt.',
  '.tttggggtttt.',
  '...thhgggt...',
  '.thhhgggggtt.',
  'thhhgggggggtt',
  'tttgggggttttt',
  '..tttttttt...',
  '.....kkk.....',
  '.....kpk.....',
]
const cottage = [
  '...........kkk....',
  '......kkk..kdk....',
  '.....korrkkkdk....',
  '....korrrrrrrrk...',
  '...korkkrrrrrrrk..',
  '..korkppkrrrrrrrk.',
  '.korkpwwpkrrrrrrrk',
  'krrkwwwwwwkkkkkkkk',
  '.kkwpwwwwpddddddk.',
  '..kwpwwwwppkkyypk.',
  '..kwpxxxwppkkyypk.',
  '..kwpxxxwpppppppk.',
  '..kppxxxpdddddddk.',
  '..kkkkkkkkkkkkkkk.',
]
const scale = (depth: number) => 0.42 + depth * 0.58
const waterY = (depth: number) => 47 + depth * scale(depth) * 90
const spacing = (depth: number) => 39 * scale(depth)

// Draw once at the native pixel grid, then only composite the moving sprites.
export function river(canvas: HTMLCanvasElement) {
  const scenery = document.createElement('canvas')
  scenery.width = 320
  scenery.height = 178
  let c = scenery.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h = 1) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const sprites = new Map<string[], HTMLCanvasElement>()
  function sprite(pixels: string[], x: number, y: number, size: number) {
    let image = sprites.get(pixels)
    if (!image) {
      image = document.createElement('canvas')
      image.width = pixels[0].length
      image.height = pixels.length
      const ink = image.getContext('2d')!
      pixels.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '.') continue
          ink.fillStyle = palette[row[i]]
          ink.fillRect(i, j, 1, 1)
        }
      })
      sprites.set(pixels, image)
    }
    const w = Math.round(image.width * size)
    const h = Math.round(image.height * size)
    c.imageSmoothingEnabled = false
    c.drawImage(image, Math.round(x - w / 2), Math.round(y - h), w, h)
  }
  const sky = ['#6cc7ef', '#96dff4', '#b5ebf5', '#ffedca', '#ffdc9f']
  sky.forEach((v, i) => rect(v, 0, i * 10, 320, 10))
  for (let j = -11; j <= 11; j++) {
    const r = Math.round(Math.sqrt(125 - j * j))
    rect('#fff6b8', 174 - r, 19 + j, r * 2)
  }
  for (const [x, y] of [
    [19, 9],
    [80, 16],
    [132, 8],
    [187, 20],
    [243, 6],
    [287, 16],
  ]) {
    rect('#fff9dc', x + 12, y, 11, 3)
    rect('#fff9dc', x + 7, y + 3, 21, 2)
    rect('#fff9dc', x, y + 5, 38, 2)
    rect('#ffd9bb', x + 4, y + 7, 27, 1)
    rect('#fff9dc', x - 8, y + 6, 5)
  }
  for (let x = 0; x < 320; x++) {
    const peak =
      16 + Math.abs(((x + 2) % 80) - 40) * 0.7 + 1.8 * Math.sin(x / 4)
    rect('#798fc1', x, peak, 1, 50)
    if (peak < 27)
      rect('#fff8e4', x, peak, 1, Math.round(27 - peak + 2 * Math.sin(x)))
    rect('#6387ae', x, 34 + 6 * Math.sin(x / 14), 1, 34)
    rect('#388278', x, 40 + 4 * Math.sin(x / 23) + Math.sin(x * 2), 1, 34)
    rect('#226862', x, 43 + 3 * Math.sin(x / 14), 1, 22)
  }
  for (const [x, y] of [
    [150, 18],
    [158, 15],
    [199, 9],
  ]) {
    rect('#43567e', x, y, 2)
    rect('#43567e', x + 2, y + 1, 2)
    rect('#43567e', x + 4, y, 2)
  }
  // The river widens toward the viewer. In portrait mode the outer woods crop away.
  const edge = (y: number) => 30 + 0.43 * (y - 46) + 3 * Math.sin(y / 9)
  for (let y = 46; y < 178; y++) {
    const width = Math.round(edge(y))
    const water =
      y < 52
        ? '#95ecda'
        : y < 66
          ? '#57ddda'
          : y < 94
            ? '#31c8d1'
            : y < 129
              ? '#1fb4cf'
              : '#1a9cc8'
    rect('#8dcc53', 0, y, 320)
    rect('#ffec93', 155 - width, y, 2 * width + 10)
    rect('#c67e53', 157 - width, y, 2 * width + 6)
    rect('#185c82', 159 - width, y, 2 * width + 2)
    rect('#1288a6', 160 - width, y, 2 * width)
    rect(water, 165 - width, y, 2 * width - 10)
    if (y % 7 < 2) rect('#90f0df', 162 - width, y, 3)
    if (y % 9 < 3) rect('#85eadc', 155 + width, y, 3)
  }
  for (let i = 0; i < 630; i++) {
    const y = 50 + ((i * 43) % 128)
    const x = (i * 227 + Math.floor(i / 16) * 117) % 320
    if (Math.abs(x - 160) < edge(y) + 9) continue
    rect(['#50ae5a', '#b5df53', '#f0f579'][i % 3], x, y, 3 + (i % 4), 2)
    if (i % 4 !== 0) continue
    rect('#328557', x + 2, y - 2, 1, 3)
    rect(['#fff9d8', '#ff7656', '#ffbc3f'][i % 3], x + 1, y - 3, 3, 2)
  }
  for (const side of [-1, 1]) {
    for (const [offset, y, size] of [
      [95, 55, 2.4],
      [62, 53, 1.6],
      [46, 52, 1],
      [116, 67, 2.2],
      [140, 70, 3.2],
      [73, 68, 1.4],
      [55, 65, 1.4],
      [151, 92, 3],
      [125, 97, 2],
      [105, 107, 2.5],
      [79, 111, 1.6],
      [138, 125, 3.4],
      [112, 141, 2.6],
      [98, 152, 1.8],
      [146, 174, 4],
      [121, 186, 3],
    ]) {
      const x = 160 + offset * side
      rect('#388b51', x - 6 * size, y - 2, Math.round(13 * size), 4)
      sprite(tree, x, y, size)
    }
  }
  sprite(cottage, 86, 88, 2)
  rect('#75443f', 226, 95, 27, 4)
  for (let j = 0; j < 5; j++) rect('#f1b668', 226 + j * 5, 91, 4, 5)
  for (const x of [225, 248]) {
    rect('#683d3b', x, 89, 4, 12)
    rect('#ffdc94', x, 89, 4, 2)
  }
  c = canvas.getContext('2d')!
  return (
    rows: Row[],
    distance: number,
    x: number,
    passed: number,
    flash: number,
    hit: boolean,
    motion: boolean,
  ) => {
    c.drawImage(scenery, 0, 0)
    const time = motion ? Math.max(0, distance + 2) : 0
    for (let i = 0; i < 62; i++) {
      const depth = (i * 0.343 + time * 0.42) % 1.25
      const y = waterY(depth)
      const px = 160 + Math.sin(i * 65) * (edge(y) - 12)
      rect(i % 4 ? '#75e3df' : '#dcfff0', px, y, 3 + (i % 5))
      if (i % 6 === 0) rect('#fffada', px + 2, y - 1, 1, 3)
    }
    for (let i = Math.min(rows.length, passed + 2); i >= passed; i--) {
      const depth = 1 - (i - distance) / 2.7
      if (depth < 0) continue
      const y = waterY(depth)
      const width = spacing(depth)
      const size = scale(depth) * 1.28
      if (i === rows.length) {
        for (let j = -10; j <= 10; j++) {
          const step = 5 * scale(depth)
          rect(
            j % 2 ? '#f85256' : '#fff8d8',
            160 + j * step,
            y,
            Math.ceil(step),
            4,
          )
        }
        continue
      }
      const row = rows[i]
      for (const lane of row.rocks) {
        const px = 160 + lane * width
        rect('#d7ffec', px - 11 * size, y - 1, Math.round(22 * size), 2)
        sprite(rock, px, y, size)
      }
      const px = 160 + row.star * width
      const lift = 3 + Math.sin(time * 8) * 1.5
      rect('#108aab', px - 5, y, 11, 2)
      sprite(star, px, y - lift, size)
      rect('#ffffe2', px + 9, y - 13, 3)
      rect('#ffffe2', px + 10, y - 14, 1, 3)
    }
    const boatX = 160 + 39 * x
    for (let i = 0; i < 15; i++) {
      const offset = (i * 5 + time * 64) % 37
      rect(
        i % 3 ? '#84e6e2' : '#fffde8',
        boatX + (i % 2 ? 1 : -1) * (9 + offset * 0.45) - 3,
        140 + offset,
        6,
        2,
      )
    }
    rect('#0b709b', boatX - 14, 138, 28, 4)
    sprite(boat, boatX, 140 + Math.sin(time * 7), 1.5)
    if (flash) {
      const color = hit ? '#ef4454' : '#ffeb42'
      for (let i = 0; i < 9; i++) {
        const t = 0.45 - flash
        rect(
          color,
          boatX + Math.cos(i * 4) * (16 + t * 38),
          128 - Math.sin(i * 4) * 14 - t * 44,
          3,
          3,
        )
      }
    }
  }
}
