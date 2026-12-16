// Path string helpers for the landmark outline scenes (400 x 560 box). Pure, no React.

export type Fn = (x: number) => number

/** Round to one decimal so path strings stay short. */
export const r1 = (n: number) => Math.round(n * 10) / 10

/** Bell bump used to shape mountain ridges. */
export const bump = (x: number, centre: number, width: number) => Math.exp(-(((x - centre) / width) ** 2))

/** Small seeded random generator so scenes look the same on every load. */
export function rng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`

export const circ = (cx: number, cy: number, r: number) =>
  `M${r1(cx - r)} ${r1(cy)}a${r} ${r} 0 1 0 ${r1(2 * r)} 0a${r} ${r} 0 1 0 ${r1(-2 * r)} 0`

export const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${r1(cx - rx)} ${r1(cy)}a${rx} ${ry} 0 1 0 ${r1(2 * rx)} 0a${rx} ${ry} 0 1 0 ${r1(-2 * rx)} 0`

export const line = (x1: number, y1: number, x2: number, y2: number) => `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`

/** Polyline that follows y = f(x). */
export function fn(f: Fn, x0: number, x1: number, step = 3): string {
  let d = `M${r1(x0)} ${r1(f(x0))}`
  for (let x = x0 + step; x < x1; x += step) d += `L${r1(x)} ${r1(f(x))}`
  return d + `L${r1(x1)} ${r1(f(x1))}`
}

export function spiral(cx: number, cy: number, rad: number, turns = 1.6, dir = 1): string {
  let d = ''
  const n = 28
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = dir * t * turns * 2 * Math.PI
    const rr = rad * (1 - t * 0.85)
    d += (i ? 'L' : 'M') + r1(cx + rr * Math.cos(a)) + ' ' + r1(cy + rr * Math.sin(a))
  }
  return d
}

/** Korean ruyi cloud as an outline. */
export function cloud(x: number, y: number, s: number): string {
  const k = (n: number) => r1(n * s)
  return (
    `M${x} ${y}c${k(-7)} 0 ${k(-9)} ${k(-8)} ${k(-2)} ${k(-10)}c${k(6)} ${k(-2)} ${k(10)} ${k(3)} ${k(6)} ${k(7)}c${k(-2)} ${k(2)} ${k(-6)} 0 ${k(-5)} ${k(-2)}` +
    `M${x} ${y}c${k(9)} 0 ${k(11)} ${k(-10)} ${k(20)} ${k(-9)}c${k(8)} ${k(1)} ${k(9)} ${k(10)} ${k(2)} ${k(11)}c${k(-5)} 0 ${k(-6)} ${k(-6)} ${k(-1)} ${k(-6)}` +
    `M${r1(x + 20 * s)} ${r1(y - 9 * s)}c${k(7)} ${k(-5)} ${k(16)} ${k(-2)} ${k(18)} ${k(5)}c${k(1)} ${k(5)} ${k(-4)} ${k(8)} ${k(-8)} ${k(5)}` +
    `M${r1(x - 6 * s)} ${r1(y + 2 * s)}h${k(40)}`
  )
}

export function birds(points: readonly (readonly [number, number, number?])[]): string {
  return points
    .map(([x, y, s = 1]) => `M${x} ${y}q${r1(4 * s)} ${r1(-4 * s)} ${r1(8 * s)} 0q${r1(4 * s)} ${r1(-4 * s)} ${r1(8 * s)} 0`)
    .join('')
}

/** Ring of short rays around a sun. */
export function rays(cx: number, cy: number, inner: number, outer: number, count = 12): string {
  let d = ''
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count
    d += line(cx + inner * Math.cos(a), cy + inner * Math.sin(a), cx + outer * Math.cos(a), cy + outer * Math.sin(a))
  }
  return d
}

/** Crescent moon outline. */
export function moon(cx: number, cy: number, rad: number): string {
  return `M${r1(cx + rad * 0.3)} ${r1(cy - rad)}A${rad} ${rad} 0 1 0 ${r1(cx + rad * 0.3)} ${r1(cy + rad)}A${r1(rad * 0.78)} ${r1(rad * 0.78)} 0 1 1 ${r1(cx + rad * 0.3)} ${r1(cy - rad)}Z`
}

/** Scalloped pine-needle cloud. */
export function clump(cx: number, cy: number, rx: number, ry: number, n = 6): string {
  let d = `M${r1(cx - rx)} ${r1(cy)}`
  for (let i = 0; i < n; i++) {
    const a1 = Math.PI * (1 - (i + 1) / n)
    const am = Math.PI * (1 - (i + 0.5) / n)
    d += `Q${r1(cx + rx * 1.22 * Math.cos(am))} ${r1(cy - ry * 1.4 * Math.sin(am))} ${r1(cx + rx * Math.cos(a1))} ${r1(cy - ry * Math.sin(a1))}`
  }
  d += `Q${r1(cx)} ${r1(cy + ry * 0.45)} ${r1(cx - rx)} ${r1(cy)}`
  for (let k = -2; k <= 2; k++) d += `M${r1(cx + k * rx * 0.34)} ${r1(cy - ry * 0.2)}l${r1(k * 0.8)} ${r1(ry * 0.45)}`
  return d
}
