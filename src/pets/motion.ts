export type Action = 'idle' | 'sleep' | 'wake' | 'eat' | 'pet' | 'play' | 'drag'
export type Food = 'fish' | 'kibble' | 'cookie'
export type Motion = {
  action: Action
  frame: number
  headX: number
  headY: number
  tilt: number
  curl: number
  bite: number
  food: Food
  mouthX: number
  mouthY: number
}

export const fps = 12
export const lengths = { eat: 36, pet: 23, wake: 18, play: 17 } as const
const wave = (frame: number, period: number) =>
  Math.sin((frame * 2 * Math.PI) / period)
function ease(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

// One 124 × 132 stage keeps the mouth, food, hats and both sprite formats in sync.
export function pose(
  action: Action,
  frame: number,
  dog: boolean,
  food: Food,
): Motion {
  let headX = 0,
    headY = 0,
    tilt = 0,
    curl = 0,
    bite = 0
  const rest = dog ? 31 : 58
  const f = frame
  switch (action) {
    case 'sleep': {
      curl = ease((f - 1) / 11)
      const breath = f < 12 ? 0 : (1 - Math.cos(((f - 12) * Math.PI) / 18)) / 2
      headY =
        rest * curl - breath * 3 - (f < 4 ? 3 * Math.sin((f * Math.PI) / 4) : 0)
      headX = (dog ? -3 : -5) * curl
      tilt = (dog ? -3 : -7) * curl
      break
    }
    case 'wake': {
      curl = 1 - ease((f - 3) / 8)
      headX = (dog ? -3 : -5) * curl
      headY = rest * curl - 4 * Math.sin(Math.PI * ease((f - 8) / 9))
      tilt = (dog ? -3 : -7) * curl + 7 * Math.sin(Math.PI * ease((f - 5) / 10))
      break
    }
    case 'eat': {
      const lower = ease((f - 2) / 6) * (1 - ease((f - 24) / 6))
      const dip = (1 - Math.cos((f * Math.PI) / 4)) / 2
      const closing = 1 - ease((f - 24) / 2)
      const chewing = f < 5 ? 0 : closing
      const reach = lower * (1 - 0.42 * dip * chewing)
      headX = lower * (dog ? 3 : 2) * wave(f, 16)
      headY = (dog ? 21 : 42) * reach
      curl = 0.6 * lower - 0.13 * dip * chewing
      tilt = (dog ? -4 : 5) * wave(f, 16) * lower
      bite = Math.max(0, 1 - Math.abs(((f + 5) % 8) - 4) / 2) * chewing
      if (f >= 29) {
        headY = -4 * Math.sin((Math.PI * (f - 29)) / 6)
        tilt = (dog ? -6 : 7) * Math.sin((Math.PI * (f - 29)) / 6)
      }
      break
    }
    case 'pet': {
      const nuzzle = Math.sin((Math.PI * f) / 22)
      headX = (dog ? 4 : 7) * wave(f, 18) * nuzzle
      headY = nuzzle * ((dog ? 4 : 3) * wave(f, 9) - 3)
      tilt = (dog ? 12 : 14) * wave(f, 18) * nuzzle
      break
    }
    case 'drag':
      tilt = wave(f, 18) * 5
      headY = -2
      break
    case 'play':
      tilt = -7 * wave(f, 16)
      headY = 3 * wave(f, 8)
      break
    case 'idle':
      headY = (-1.6 * (1 - Math.cos((f * Math.PI) / 18))) / 2
  }
  headX = Math.round(headX)
  headY = Math.round(headY)
  tilt = Math.round(tilt)
  const angle = (tilt * Math.PI) / 180
  const distance = dog ? (7 * 124) / 42 : 16
  const mouthX =
    (dog ? (18 * 124) / 42 : 48) + headX - Math.sin(angle) * distance
  const mouthY =
    (dog ? 8 + (16 * 124) / 42 : 36) + headY + Math.cos(angle) * distance
  return { action, frame, headX, headY, tilt, curl, bite, food, mouthX, mouthY }
}
