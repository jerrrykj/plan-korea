// Path builders for nature in the landmark scenes: ridges, contours, pines, clouds, water, sky.
// Pure string helpers in a 400 x 560 box, no React.

export type Fn = (x: number) => number

export const r = (n: number) => Math.round(n * 10) / 10

/** Bell bump used to shape mountain ridges. */
export const bump = (x: number, centre: number, width: number) => Math.exp(-(((x - centre) / width) ** 2))

/** Small seeded random generator so scenes look the same on every load. */
export function rng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Polyline that follows y = f(x) (shifted down by dy). */
export function curve(f: Fn, x0 = 0, x1 = 400, dy = 0, step = 4): string {
  let d = `M${x0} ${r(f(x0) + dy)}`
  for (let x = x0 + step; x <= x1; x += step) d += `L${x} ${r(f(x) + dy)}`
  return d
}

/** Contour lines under a ridge, each one lower and a little shorter. */
export function contours(f: Fn, count: number, gap: number, x0 = 0, x1 = 400): string {
  let d = ''
  for (let k = 1; k <= count; k++) d += curve(f, x0 + k * 6, x1 - k * 6, k * gap)
  return d
}

export function circle(cx: number, cy: number, rad: number): string {
  return `M${r(cx + rad)} ${r(cy)}a${rad} ${rad} 0 1 1 ${r(-2 * rad)} 0a${rad} ${rad} 0 1 1 ${r(2 * rad)} 0`
}

/** Sun: two rings and short rays. */
export function sun(cx: number, cy: number, rad: number, rays = 12): string {
  let d = circle(cx, cy, rad) + circle(cx, cy, rad * 0.72)
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2
    d += `M${r(cx + (rad + 6) * Math.cos(a))} ${r(cy + (rad + 6) * Math.sin(a))}L${r(cx + (rad + 13) * Math.cos(a))} ${r(cy + (rad + 13) * Math.sin(a))}`
  }
  return d
}

/** Moon with a few craters. */
export function moon(cx: number, cy: number, rad: number): string {
  return circle(cx, cy, rad) + circle(cx - rad * 0.35, cy - rad * 0.2, rad * 0.18) + circle(cx + rad * 0.3, cy + rad * 0.3, rad * 0.12) + circle(cx + rad * 0.25, cy - rad * 0.4, rad * 0.08)
}

/** Twinkle stars (small plus signs). */
export function stars(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `M${x - 3} ${y}h6M${x} ${y - 3}v6`).join('')
}

/** Spiral, the core of the Korean cloud motif. */
export function spiral(cx: number, cy: number, rad: number, turns = 1.5, dir: 1 | -1 = 1): string {
  let d = ''
  const end = turns * Math.PI * 2
  for (let t = 0; t <= end; t += 0.25) {
    const rr = rad * (1 - (t / end) * 0.85)
    d += `${d ? 'L' : 'M'}${r(cx + rr * Math.cos(dir * t))} ${r(cy + rr * Math.sin(dir * t))}`
  }
  return d
}

/** Traditional Korean cloud: two spirals and a trailing tail. */
export function koreanCloud(x: number, y: number, s: number): string {
  return (
    spiral(x, y, 10 * s, 1.5, 1) +
    spiral(x + 26 * s, y - 6 * s, 13 * s, 1.5, -1) +
    `M${r(x - 10 * s)} ${r(y + 8 * s)}C${r(x + 10 * s)} ${r(y + 16 * s)} ${r(x + 40 * s)} ${r(y + 14 * s)} ${r(x + 70 * s)} ${r(y + 4 * s)}`
  )
}

export function pine(x: number, y: number, h: number): string {
  let d = `M${r(x)} ${r(y)}v${r(-h * 0.25)}`
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1)
    const yy = y - h * 0.25 - i * h * 0.22
    d += `M${r(x - w)} ${r(yy)}L${r(x)} ${r(yy - h * 0.4)}L${r(x + w)} ${r(yy)}Z`
  }
  return d
}

/** Pines scattered on a slope below ridge f, skipping the x range in `avoid`. */
export function forest(seed: number, f: Fn, x0: number, x1: number, count: number, depth = 60, avoid: readonly [number, number] = [0, 0], maxY = 520): string {
  const rand = rng(seed)
  let d = ''
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0)
    const y = f(x) + 8 + rand() * depth
    if ((x > avoid[0] && x < avoid[1]) || y > maxY) continue
    d += pine(x, y, 9 + rand() * 9)
  }
  return d
}

/** Rows of small wave strokes. */
export function waves(x0: number, x1: number, y: number, rows: number, gap = 8, len = 20): string {
  let d = ''
  for (let row = 0; row < rows; row++) {
    const yy = y + row * gap
    for (let x = x0 + (row % 2) * (len / 2); x < x1 - len; x += len * 1.6) d += `M${r(x)} ${r(yy)}q${len / 4} -3 ${len / 2} 0t${len / 2} 0`
  }
  return d
}

export function birds(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `M${x - 6} ${y - 2}q3 -2 6 2q3 -4 6 -2`).join('')
}

export function blossom(x: number, y: number, size = 4): string {
  let d = circle(x, y, size * 0.35)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    d += circle(x + Math.cos(a) * size, y + Math.sin(a) * size, size * 0.55)
  }
  return d
}

export function petals(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y]) => `M${x} ${y}q3 -4 7 -1q-3 4 -7 1`).join('')
}

/** Vertical dashed reflection strokes in water. */
export function reflection(xs: readonly number[], y0: number, y1: number): string {
  let d = ''
  for (const x of xs) for (let y = y0; y < y1; y += 9) d += `M${x} ${y}v4`
  return d
}
