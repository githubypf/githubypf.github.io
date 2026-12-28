export function buildSprite(
  w: number,
  h: number,
  compose: () => void,
): {
  grid: string[][]
  eyes: { cx: number; cy: number; w: number; h: number }[]
}
export function composeSit(options: object): void
export const PATTERNS: Record<string, string>[],
  BUILDS: Record<string, object>,
  PATTERN_BUILD: string[],
  TABBY: boolean[]
