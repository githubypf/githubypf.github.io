type Pen = CanvasRenderingContext2D
function sky(c: Pen, h: number, colors: string[]) {
  const gradient = c.createLinearGradient(0, 0, 0, h)
  colors.forEach((s, i) => gradient.addColorStop(i / (colors.length - 1), s))
  c.fillStyle = gradient
  c.fillRect(0, 0, 480, h)
}
function path(c: Pen, fill: string, d: string) {
  c.fillStyle = fill
  c.fill(new Path2D(d))
}

// Draw the lake and the train of mountains on a 160-pixel-wide grid.
export function sunset(c: Pen, h: number) {
  sky(c, h, ['#c7cfee', '#ffe2d9', '#ffc084', '#da7892'])
  c.save()
  c.translate(0, h - 222)
  c.scale(3, 3)
  c.fillStyle = '#fffbab'
  for (let i = -14; i <= 14; i++) {
    const r = Math.floor(Math.sqrt(210 - i * i))
    c.fillRect(116 - r, 32 + i, 2 * r, 1)
  }
  path(
    c,
    '#fff0c4',
    'M0 22h15v-3h10v2h9v2h9v1H0ZM88 28h8v-2h10v2h14v1H88Zm31-13h12v-2h9v-2h15v2h5v3h-41Z',
  )
  path(c, '#f99e79', 'M99 35h9v1h-9Zm25-2h15v1h-15Z')
  path(
    c,
    '#cb8390',
    'M0 22h8v3h8v3h5v3h6v-2h5v-2h6v-4h5v3h5v3h5v3h5v3h7v3h7v-2h5v-3h5v-3h5v3h4v3h5v2h6v2h9v2h10v-2h8v-3h5v-2h8v-3h7v-3h11v18H0Z',
  )
  path(
    c,
    '#945980',
    'M0 26h11v4h5v3h5v2h10v3h9v-2h5v-2h6v3h6v3h9v3h9v1h18v2h15v2h12v-3h7v-2h6v-2h8v-4h7v-3h12v18H0Z',
  )
  path(
    c,
    '#654875',
    'M0 32h7v3h7v3h6v2h5v3h8v2h9v2h12v2h16v1h17v2h40v-2h7v-3h7v-3h9v-3h10v14H0Z',
  )
  path(c, '#f2a088', 'M0 51h160v23H0Z')
  path(
    c,
    '#d57f8f',
    'M0 55h68v1h26v1H0Zm0 5h74v2H0Zm0 5h100v3h60v6H0Zm126-12h34v3h-34Zm4 7h30v3h-30Z',
  )
  path(
    c,
    '#ffec9c',
    'M93 51h40v1H93Zm7 2h24v1h-24Zm-2 2h15v1H98Zm9 2h17v1h-17Zm-6 2h21v1h-21Zm3 3h7v1h-7Zm11 2h6v1h-6Z',
  )
  path(
    c,
    '#42315b',
    'M0 42h6v3h8v3h5v2h8v3h12v2h5v2H0Zm0 13h14v5h17v2h20v3h20v2h23v3h20v-2h14v-4h8v-4h8v-5h6v-5h10v24H0Z',
  )
  const pine =
    'M-1 0v-4h-5v-2h2v-2h2v-1h-3v-2h2v-2h1v-1h-2v-2h2v-3h1v-3h2v3h1v3h2v2H2v1h1v2h2v2H2v1h2v2h2v2H1v4Z'
  for (const [x, y, z] of [
    [4, 55, 1.3],
    [11, 61, 0.96],
    [19, 64, 1.42],
    [33, 68, 0.72],
    [45, 69, 0.46],
    [139, 70, 0.6],
    [149, 67, 1],
    [157, 64, 1.25],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(z, z)
    path(c, '#392c53', pine)
    c.restore()
  }
  path(c, '#5d4260', 'M74 60h14v1h-2v1H76v-1h-2Zm8-9h1v9h-1Z')
  path(c, '#fff1c8', 'M81 52v6h-5v-1h1v-2h2v-2h1v-1Z')
  c.restore()
  path(
    c,
    '#745775',
    'M367 43h8v3h5v4h4v-4h6v-3h7v4h-7v4h-5v4h-6v-4h-5v-4h-7Zm37-14h7v3h5v-3h7v3h-6v4h-6v-4h-7Z',
  )
}

export function letter(c: Pen, h: number) {
  sky(c, h, ['#fffdf2', '#f9efda'])
  c.save()
  c.beginPath()
  c.rect(8, 8, 464, h - 16)
  c.rect(15, 15, 450, h - 30)
  c.clip('evenodd')
  for (let x = -h; x < 480; x += 24) {
    c.strokeStyle = Math.round(x / 24) % 2 ? '#6388ab' : '#c96758'
    c.lineWidth = 9
    c.beginPath()
    c.moveTo(x, h)
    c.lineTo(x + h, 0)
    c.stroke()
  }
  c.restore()
  c.strokeStyle = '#e3cda9'
  c.lineWidth = 1
  c.strokeRect(21, 21, 438, h - 42)
  c.save()
  c.translate(386, 65)
  c.rotate(0.12)
  c.strokeStyle = '#c97060'
  c.setLineDash([4, 3])
  c.lineWidth = 4
  c.strokeRect(-25, -26, 50, 52)
  c.fillStyle = '#ffc49f'
  c.fillRect(-21, -22, 42, 44)
  path(c, '#56866b', 'M-2 19V2h3v7h6V6h6v7H8v3H1v3ZM-3 15h-7v-3h-4V6h6v3h5Z')
  path(c, '#fffdf4', 'M-5-17H5v6h7v9H5v6H-5v-6h-7v-9h7Z')
  c.fillStyle = '#f7a227'
  c.fillRect(-4, -10, 8, 8)
  c.restore()
  c.strokeStyle = '#96685288'
  c.lineWidth = 1.5
  for (let i = 0; i < 3; i++) {
    const y = 59 + i * 5
    c.beginPath()
    c.moveTo(310, y)
    c.bezierCurveTo(332, y - 12, 348, y + 11, 374, y)
    c.stroke()
  }
  c.beginPath()
  c.arc(331, 65, 21, 0, Math.PI * 2)
  c.stroke()
  c.save()
  c.translate(49, h - 56)
  path(
    c,
    '#c3544a',
    'M0 3h4V0h6v4h4V0h6v3h4v7h-3v4h-4v3h-3v3h-4v-3H7v-3H3v-4H0Z',
  )
  c.restore()
}
export function night(c: Pen, h: number) {
  sky(c, h, ['#141936', '#293164', '#5c5b98'])
  for (let i = 1; i < 231; i++) {
    const x = (i * 173) % 477,
      y = (i * i * 11 + i * 37) % h
    c.fillStyle =
      x < 35 || x > 445 || y < 106 || y > h - 68 ? '#ffecc5cc' : '#b0c9ff36'
    const s = i % 5 ? 1 : 2
    c.fillRect(x, y, s, s)
  }
  c.save()
  c.translate(240, 62)
  const glow = c.createRadialGradient(0, 0, 12, 0, 0, 64)
  glow.addColorStop(0, '#ffda872b')
  glow.addColorStop(1, '#ffd99100')
  c.fillStyle = glow
  c.fillRect(-64, -64, 128, 128)
  path(c, '#ffe7a7', 'M1-23A23 23 0 1 0 22 5A20 20 0 0 1 1-23Z')
  for (const [x, y, r] of [
    [-98, 13, 4],
    [-49, -5, 7],
    [30, -16, 5],
    [61, 12, 7],
    [110, -2, 3],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    path(c, '#ffe7a7', 'M0-1Q.05-.1.8 0Q.05.1 0 1Q-.05.1-.8 0Q-.05-.1 0-1Z')
    c.restore()
  }
  c.restore()
  c.save()
  c.translate(0, h)
  path(c, '#373961', 'M0-70Q96-14 208-30T480-52V0H0Z')
  path(c, '#181e3b', 'M0-38Q142-54 251-23T480-36V0H0Z')
  path(c, '#14192e', 'M383-17v-25l21-18 21 18v25ZM414-53v-10h6v15Z')
  c.fillStyle = '#ffcd82'
  c.fillRect(393, -40, 9, 10)
  c.fillRect(408, -40, 8, 10)
  c.restore()
}
