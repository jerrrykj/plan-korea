// Small path builders for the landmark line drawings (pure string helpers, no React).
// All coordinates are in each scene's 400 x 560 viewBox.

const r = (n: number) => Math.round(n * 10) / 10

/** Grid of short window strokes inside a box. */
export function windows(x: number, y: number, w: number, h: number, cols: number, rows: number): string {
  let d = ''
  const dx = w / cols
  const dy = h / rows
  for (let c = 0; c < cols; c++) {
    for (let row = 0; row < rows; row++) {
      const wx = x + dx * c + dx * 0.3
      const wy = y + dy * row + dy * 0.3
      d += `M${r(wx)} ${r(wy)}h${r(dx * 0.4)}`
    }
  }
  return d
}

/** A row of flat-topped buildings along the ground, with windows. Heights repeat from the list. */
export function skyline(x0: number, x1: number, ground: number, heights: readonly number[], width = 26): string {
  let d = ''
  let x = x0
  let i = 0
  while (x < x1) {
    const h = heights[i % heights.length] ?? 40
    const w = Math.min(width - (i % 3) * 4, x1 - x)
    d += `M${r(x)} ${ground}V${ground - h}h${r(w)}V${ground}`
    if (w > 12) d += windows(x + 2, ground - h + 4, w - 4, h - 8, Math.max(1, Math.floor(w / 7)), Math.max(1, Math.floor(h / 9)))
    x += w + 3
    i++
  }
  return d
}

/** Wavy water lines below a horizon. */
export function waves(x0: number, x1: number, y: number, rows: number, gap = 9, len = 18): string {
  let d = ''
  for (let row = 0; row < rows; row++) {
    const yy = y + row * gap
    const shift = (row % 2) * (len / 2)
    for (let x = x0 + shift; x < x1 - len; x += len * 1.7) {
      d += `M${r(x)} ${yy}q${len / 4} -3 ${len / 2} 0t${len / 2} 0`
    }
  }
  return d
}

/** Tile ridges on a hanok roof: vertical strokes from the eave line up to the roof surface. */
export function roofTiles(x0: number, x1: number, bottom: (x: number) => number, top: (x: number) => number, step = 7): string {
  let d = ''
  for (let x = x0; x <= x1; x += step) {
    const b = bottom(x)
    const t = top(x)
    if (b - t > 3) d += `M${r(x)} ${r(b)}V${r(t)}`
  }
  return d
}

/** Top surface of hanokRoof: flat ridge in the middle, sloping down to the eave corners. */
export function roofTop(x0: number, x1: number, eaveY: number, ridgeY: number, inset: number): (x: number) => number {
  return (x) => {
    const left = x0 + inset
    const right = x1 - inset
    if (x >= left && x <= right) return ridgeY
    const dist = x < left ? left - x : x - right
    return ridgeY + ((eaveY - ridgeY) * dist) / (inset - 40)
  }
}

/** Curved hanok roof outline: upturned eaves at both ends, ridge on top. */
export function hanokRoof(x0: number, x1: number, eaveY: number, ridgeY: number, inset: number, lift = 14): string {
  const mid = (x0 + x1) / 2
  return (
    `M${x0} ${eaveY - lift}Q${x0 + 10} ${eaveY} ${x0 + 40} ${eaveY}H${x1 - 40}Q${x1 - 10} ${eaveY} ${x1} ${eaveY - lift}` +
    `M${x0 + 40} ${eaveY}Q${x0 + inset * 0.7} ${(eaveY + ridgeY) / 2} ${x0 + inset} ${ridgeY}H${x1 - inset}` +
    `Q${x1 - inset * 0.7} ${(eaveY + ridgeY) / 2} ${x1 - 40} ${eaveY}` +
    `M${x0 + inset - 6} ${ridgeY}q-4 -5 -2 -10M${x1 - inset + 6} ${ridgeY}q4 -5 2 -10M${mid - 30} ${ridgeY - 2}h60`
  )
}

/** Parabola-shaped eave line for roofTiles (lowest in the middle, lifted at the ends). */
export function eaveCurve(x0: number, x1: number, eaveY: number, lift: number): (x: number) => number {
  const mid = (x0 + x1) / 2
  const half = (x1 - x0) / 2
  return (x) => eaveY - lift * ((x - mid) / half) ** 4
}

/** Little "v" birds. */
export function birds(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `M${x - 5} ${y - 2}q3 -1 5 2q2 -3 5 -2`).join('')
}

/** Columns between two heights (pavilion posts). */
export function columns(x0: number, x1: number, count: number, top: number, bottom: number): string {
  let d = ''
  const step = (x1 - x0) / (count - 1)
  for (let i = 0; i < count; i++) d += `M${r(x0 + step * i)} ${top}V${bottom}`
  return d
}

/** Circle as a path. */
export function circle(cx: number, cy: number, rad: number): string {
  return `M${cx + rad} ${cy}a${rad} ${rad} 0 1 1 ${-2 * rad} 0a${rad} ${rad} 0 1 1 ${2 * rad} 0`
}

/** Stone courses: horizontal rows with staggered vertical joints. */
export function bricks(x: number, y: number, w: number, h: number, rowH = 14, brickW = 30): string {
  let d = ''
  for (let row = 0; row * rowH < h; row++) {
    const yy = y + row * rowH
    d += `M${x} ${yy}h${w}`
    const shift = (row % 2) * (brickW / 2)
    for (let bx = x + shift + brickW; bx < x + w; bx += brickW) d += `M${r(bx)} ${yy}v${Math.min(rowH, y + h - yy)}`
  }
  return d
}

/** Staircase rising from (x, y) by `steps` treads of size dx by dy, with a sloped rail above. */
export function stairs(x: number, y: number, steps: number, dx: number, dy: number, dir: 1 | -1 = 1): string {
  let d = `M${x} ${y}`
  for (let i = 0; i < steps; i++) d += `v${-dy}h${dir * dx}`
  d += `M${x} ${y - dy - 16}l${dir * dx * steps} ${-dy * steps}`
  return d
}

/** Vertical hangers under a quadratic cable from p0 via c to p1, down to the deck. */
export function hangers(p0: readonly [number, number], c: readonly [number, number], p1: readonly [number, number], deckY: number, count: number): string {
  let d = ''
  for (let i = 1; i < count; i++) {
    const t = i / count
    const x = (1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t ** 2 * p1[0]
    const y = (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t ** 2 * p1[1]
    if (deckY - y > 2) d += `M${r(x)} ${r(y)}V${deckY}`
  }
  return d
}

/** Symmetric tower outline around cx from top to bottom; half(y) gives the half width. Adds floor lines. */
export function tower(cx: number, top: number, bottom: number, half: (y: number) => number, floorGap: number): string {
  let left = `M${cx} ${top}`
  let right = `M${cx} ${top}`
  for (let y = top + 6; y <= bottom; y += 6) {
    left += `L${r(cx - half(y))} ${y}`
    right += `L${r(cx + half(y))} ${y}`
  }
  let floors = ''
  for (let y = top + floorGap * 3; y < bottom; y += floorGap) floors += `M${r(cx - half(y))} ${y}H${r(cx + half(y))}`
  return left + right + floors
}

/** Five-petal blossom. */
export function blossom(x: number, y: number, size = 4): string {
  let d = circle(x, y, size * 0.35)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    d += circle(r(x + Math.cos(a) * size), r(y + Math.sin(a) * size), size * 0.55)
  }
  return d
}

/** Falling petals: small leaf shapes. */
export function petals(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `M${x} ${y}q3 -4 7 -1q-3 4 -7 1`).join('')
}

/** Small pine trees (triangles on a stem) along a list of base points. */
export function pines(points: readonly (readonly [number, number])[], h = 16): string {
  return points.map(([x, y]) => `M${x} ${y}v-4M${x - h / 3} ${y - 4}L${x} ${y - h}L${x + h / 3} ${y - 4}Z`).join('')
}
