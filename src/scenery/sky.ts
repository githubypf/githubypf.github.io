// Both 12-hour scenes use five colour stops, three local hours apart.
export function skyAt(progress: number) {
  const t = Math.max(0, Math.min(1, progress))
  const step = Math.min(3, Math.floor(t * 4))
  const fraction = t * 4 - step
  function tint(...stops: [number, number, number, number, number]) {
    const from = stops[step]
    const to = stops[step + 1]
    const rgb = [16, 8, 0].map((n) => {
      const start = (from >> n) & 255
      return Math.round(start + (((to >> n) & 255) - start) * fraction)
    })
    return 'rgb(' + rgb.join(',') + ')'
  }
  return { t, altitude: Math.sin(t * Math.PI), tint }
}
