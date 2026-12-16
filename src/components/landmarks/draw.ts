// Path builders for buildings in the landmark scenes: windows, skylines, hanok roofs, walls, towers, bridges.
// Pure string helpers in a 400 x 560 box, no React.
import { rng, r, type Fn } from './nature'

/** Grid of short window strokes inside a box. */
export function windows(x: number, y: number, w: number, h: number, cols: number, rows: number): string {
  let d = ''
  const dx = w / cols
  const dy = h / rows
  for (let c = 0; c < cols; c++) for (let row = 0; row < rows; row++) d += `M${r(x + dx * c + dx * 0.3)} ${r(y + dy * row + dy * 0.3)}h${r(dx * 0.4)}`
  return d
}

/** Random row of flat-topped buildings with windows and the odd antenna. */
export function skyline(seed: number, x0: number, x1: number, ground: number, minH: number, maxH: number): string {
  const rand = rng(seed)
  let d = ''
  let x = x0
  while (x < x1) {
    const w = Math.min(14 + rand() * 20, x1 - x)
    const h = minH + rand() * (maxH - minH)
    d += `M${r(x)} ${ground}V${r(ground - h)}h${r(w)}V${ground}`
    if (rand() > 0.65) d += `M${r(x + w / 2)} ${r(ground - h)}v-8`
    for (let yy = ground - h + 5; yy < ground - 4; yy += 6) for (let xx = x + 3; xx < x + w - 4; xx += 5) d += `M${r(xx)} ${r(yy)}h2.4`
    x += w + 2 + rand() * 3
  }
  return d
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

/** Top surface of hanokRoof: flat ridge in the middle, sloping down to the eave corners. */
export function roofTop(x0: number, x1: number, eaveY: number, ridgeY: number, inset: number): Fn {
  return (x) => {
    const left = x0 + inset
    const right = x1 - inset
    if (x >= left && x <= right) return ridgeY
    const dist = x < left ? left - x : x - right
    return ridgeY + ((eaveY - ridgeY) * dist) / (inset - 40)
  }
}

/** A full hanok roof: outline, tile ridges and a row of dancheong brackets under the eave. */
export function fullRoof(x0: number, x1: number, eaveY: number, ridgeY: number, inset: number): string {
  const top = roofTop(x0, x1, eaveY, ridgeY, inset)
  let d = hanokRoof(x0, x1, eaveY, ridgeY, inset)
  for (let x = x0 + 40; x <= x1 - 40; x += 6) if (eaveY - top(x) > 3) d += `M${r(x)} ${eaveY}V${r(top(x))}`
  for (let x = x0 + 46; x < x1 - 46; x += 9) d += `M${x} ${eaveY + 2}h5v5h-5Z`
  return d
}

/** Small open pavilion (like Namsan's Palgakjeong): posts, rail and a mini curved roof. */
export function pavilion(x: number, y: number, w: number): string {
  const h = w * 0.55
  return (
    `M${x} ${y}h${w}M${x + 3} ${y}v${-h}M${x + w / 2} ${y}v${-h}M${x + w - 3} ${y}v${-h}M${x} ${y - h * 0.35}h${w}` +
    `M${x - 6} ${y - h - 3}q4 4 10 4h${w - 8}q6 0 10 -4M${x + 4} ${y - h + 1}q${w * 0.2} -${h * 0.5} ${w / 2 - 4} -${h * 0.62}q${w * 0.3} ${h * 0.12} ${w / 2 - 4} ${h * 0.62}M${x + w / 2} ${y - h * 1.62}v-5`
  )
}

/** Columns between two heights. */
export function columns(x0: number, x1: number, count: number, top: number, bottom: number): string {
  let d = ''
  const step = (x1 - x0) / (count - 1)
  for (let i = 0; i < count; i++) d += `M${r(x0 + step * i)} ${top}V${bottom}`
  return d
}

/** Lattice window panels (Korean changho) between columns. */
export function lattice(x0: number, x1: number, panels: number, top: number, bottom: number): string {
  let d = ''
  const pw = (x1 - x0) / panels
  for (let p = 0; p < panels; p++) {
    const x = x0 + p * pw + 3
    const w = pw - 6
    d += `M${r(x)} ${top}h${r(w)}v${bottom - top}h${r(-w)}Z`
    for (let gx = x + w / 3; gx < x + w - 1; gx += w / 3) d += `M${r(gx)} ${top}V${bottom}`
    for (let gy = top + 6; gy < bottom; gy += 6) d += `M${r(x)} ${gy}h${r(w)}`
  }
  return d
}

/** Stone courses: rows with staggered joints. */
export function bricks(x: number, y: number, w: number, h: number, rowH = 14, brickW = 30): string {
  let d = ''
  for (let row = 0; row * rowH < h; row++) {
    const yy = y + row * rowH
    d += `M${x} ${yy}h${w}`
    for (let bx = x + (row % 2) * (brickW / 2) + brickW; bx < x + w; bx += brickW) d += `M${r(bx)} ${yy}v${Math.min(rowH, y + h - yy)}`
  }
  return d
}

/** Fortress wall following a ridge, with merlons on top. */
export function fortressWall(f: Fn, x0: number, x1: number, dy: number): string {
  let d = ''
  for (let x = x0; x < x1; x += 4) d += `${d ? 'L' : 'M'}${x} ${r(f(x) + dy)}`
  for (let x = x0; x < x1; x += 4) d += `${x === x0 ? 'M' : 'L'}${x} ${r(f(x) + dy - 6)}`
  for (let x = x0; x < x1 - 4; x += 8) d += `M${x} ${r(f(x) + dy - 6)}v-4h4v4`
  return d
}

/** Staircase rising from (x, y), with a sloped rail above. */
export function stairs(x: number, y: number, steps: number, dx: number, dy: number, dir: 1 | -1 = 1): string {
  let d = `M${x} ${y}`
  for (let i = 0; i < steps; i++) d += `v${-dy}h${dir * dx}`
  return d + `M${x} ${y - dy - 16}l${dir * dx * steps} ${-dy * steps}`
}

type Pt = readonly [number, number]
const quad = (p0: Pt, c: Pt, p1: Pt, t: number): [number, number] => [
  (1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t ** 2 * p1[0],
  (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t ** 2 * p1[1],
]

/** Vertical hangers under a quadratic cable, down to the deck. */
export function hangers(p0: Pt, c: Pt, p1: Pt, deckY: number, count: number): string {
  let d = ''
  for (let i = 1; i < count; i++) {
    const [x, y] = quad(p0, c, p1, i / count)
    if (deckY - y > 2) d += `M${r(x)} ${r(y)}V${deckY}`
  }
  return d
}

/** Points along a quadratic cable (for little lights). */
export function cablePoints(p0: Pt, c: Pt, p1: Pt, count: number): [number, number][] {
  return Array.from({ length: count - 1 }, (_, i) => quad(p0, c, p1, (i + 1) / count))
}

/** Zigzag truss between two horizontal lines. */
export function truss(x0: number, x1: number, top: number, bottom: number, step = 10): string {
  let d = `M${x0} ${top}`
  for (let x = x0; x < x1; x += step) d += `L${x + step / 2} ${bottom}L${x + step} ${top}`
  return d
}

/** Tapering tower around cx: outline, floor lines and vertical mullions. */
export function tower(cx: number, top: number, bottom: number, half: Fn, floorGap: number): string {
  let left = `M${cx} ${top}`
  let right = `M${cx} ${top}`
  for (let y = top + 6; y <= bottom; y += 6) {
    left += `L${r(cx - half(y))} ${y}`
    right += `L${r(cx + half(y))} ${y}`
  }
  let more = ''
  for (let y = top + floorGap * 3; y < bottom; y += floorGap) more += `M${r(cx - half(y))} ${y}H${r(cx + half(y))}`
  for (const k of [-0.55, 0.55]) {
    let m = ''
    for (let y = top + 40; y <= bottom; y += 6) m += `${m ? 'L' : 'M'}${r(cx + k * half(y))} ${y}`
    more += m
  }
  return left + right + more
}
