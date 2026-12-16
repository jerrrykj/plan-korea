// Building blocks for the outline scenes: hanok roofs, brackets, columns, doors, stone work,
// pines and mountains. Each draws into a SceneBuilder. Pure, no React.
import { SceneBuilder, type Tone } from './palette'
import { circ, clump, ell, fn, line, r1, rect, rng, spiral, type Fn } from './primitives'

/** Twisted Korean red pine: trunk, branches and needle clouds. */
export function pine(p: SceneBuilder, x: number, base: number, h: number, rand: () => number, tone: Tone = 'jade') {
  const lean = (rand() - 0.5) * 14
  const tx = r1(x + lean * 0.7)
  p.add(
    `M${x - 2} ${base}C${x - 3} ${r1(base - h * 0.4)} ${r1(x + lean)} ${r1(base - h * 0.6)} ${tx} ${r1(base - h)}` +
      `M${x + 2} ${base}C${x + 1} ${r1(base - h * 0.4)} ${r1(x + lean + 3)} ${r1(base - h * 0.6)} ${r1(x + lean * 0.7 + 2)} ${r1(base - h)}`,
    'red',
    0.8,
  )
  for (let i = 0; i < 4; i++) {
    const yy = base - h * (0.5 + i * 0.17)
    const side = i % 2 ? 1 : -1
    const w = h * (0.36 - i * 0.06)
    const cx = x + lean * (0.5 + i * 0.15) + side * w * 0.45
    p.add(`M${r1(x + lean * (0.4 + i * 0.15))} ${r1(yy + 4)}Q${r1(cx)} ${r1(yy + 2)} ${r1(cx + side * w * 0.3)} ${r1(yy)}`, 'red', 0.7)
    p.add(clump(cx, yy, w * 0.6, h * 0.07), tone, 0.9)
  }
  p.add(clump(x + lean * 0.7, base - h - 2, h * 0.17, h * 0.07, 5), tone, 0.9)
}

export function mountain(p: SceneBuilder, f: Fn, x0 = 0, x1 = 400, tone: Tone = 'jade') {
  p.add(fn(f, x0, x1, 3), tone, 1.2)
}

export interface RoofOptions {
  japsang?: number
  tile?: number
}

/**
 * Hanok roof in outline: ridge with chimi ends, hip ridges, tile courses, end-tile row and rafter ends.
 * Its silhouette is cut first, so lines drawn earlier (mountains, walls) stop at the roof edge.
 */
export function roof(p: SceneBuilder, x0: number, x1: number, eave: number, ridge: number, inset: number, lift: number, o: RoofOptions = {}) {
  const L = x0 + inset
  const R = x1 - inset
  const tile = o.tile ?? 4.5
  const ev: Fn = (x) => {
    const dl = (x0 + 46 - x) / 46
    const dr = (x - (x1 - 46)) / 46
    if (dl > 0) return eave - lift * dl * dl
    if (dr > 0) return eave - lift * dr * dr
    return eave
  }
  const top: Fn = (x) => {
    if (x >= L && x <= R) return ridge
    const t = x < L ? (L - x) / (L - x0) : (x - R) / (x1 - R)
    return ridge + (ev(x) - 2 - ridge) * (1 - (1 - t) ** 1.8)
  }
  p.cut(fn(top, x0, x1, 2) + `L${x1} ${r1(ev(x1) + 10)}L${x0} ${r1(ev(x0) + 10)}Z`)
  p.add(fn(top, x0, x1, 2) + fn(ev, x0, x1, 2) + line(x0, ev(x0), x0, top(x0)) + line(x1, ev(x1), x1, top(x1)), 'ink', 1.35)
  p.add(fn((x) => ev(x) + 3.2, x0 + 3, x1 - 3, 2), 'ink', 0.9)
  let tiles = ''
  let ends = ''
  for (let x = x0 + 5; x <= x1 - 5; x += tile) {
    const y0 = ev(x) - 1
    const y1 = top(x) + 2.5
    if (y0 - y1 > 3) tiles += line(x, y0, x + (x < (x0 + x1) / 2 ? -1.2 : 1.2), y1)
    ends += circ(x, ev(x) + 1.2, 1.1)
  }
  p.add(tiles, 'ink', 0.45, 0.85).add(ends, 'ink', 0.5)
  let raf = ''
  for (let x = x0 + 26; x <= x1 - 26; x += 6.5) raf += circ(x, ev(x) + 7, 1.6)
  p.add(raf, 'red', 0.6)
  p.add(line(L - 6, ridge, R + 6, ridge) + line(L - 4, ridge - 4, R + 4, ridge - 4) + line(L - 6, ridge, L - 4, ridge - 4) + line(R + 6, ridge, R + 4, ridge - 4), 'ink', 1.1)
  p.add(`M${L - 6} ${ridge}q-8 -2 -8 -12q5 1 7 6q1 -6 5 -8q0 6 -2 10M${R + 6} ${ridge}q8 -2 8 -12q-5 1 -7 6q-1 -6 -5 -8q0 6 2 10`, 'ink', 1)
  const hl = x0 + inset * 0.45
  const hr = x1 - inset * 0.45
  p.add(
    `M${L - 4} ${ridge + 1}Q${r1(hl)} ${r1(top(hl) + 1)} ${x0 + 3} ${r1(ev(x0 + 3) - 3)}M${R + 4} ${ridge + 1}Q${r1(hr)} ${r1(top(hr) + 1)} ${x1 - 3} ${r1(ev(x1 - 3) - 3)}`,
    'ink',
    0.9,
  )
  if (o.japsang) {
    let j = ''
    for (let i = 1; i <= o.japsang; i++) {
      const t = 0.18 + i * 0.1
      const xl = x0 + 3 + (L - x0) * t * 0.9
      const xr = x1 - 3 - (x1 - R) * t * 0.9
      j += `M${r1(xl)} ${r1(top(xl) - 1)}v-4q2 -3 4 0v3M${r1(xr)} ${r1(top(xr) - 1)}v-4q-2 -3 -4 0v3`
    }
    p.add(j, 'ink', 0.7)
  }
}

/** Bracket band (gongpo) with painted beams (dancheong) under an eave. */
export function brackets(p: SceneBuilder, x0: number, x1: number, y: number, n: number) {
  p.add(line(x0, y, x1, y) + line(x0, y + 18, x1, y + 18) + line(x0, y + 26, x1, y + 26), 'ink', 0.9)
  const step = (x1 - x0) / n
  let b = ''
  for (let i = 0; i <= n; i++) {
    const cx = x0 + i * step
    b += rect(cx - 3, y + 12, 6, 6) + line(cx - 11, y + 12, cx + 11, y + 12) + `M${r1(cx - 11)} ${y + 12}q-2 -3 0 -5M${r1(cx + 11)} ${y + 12}q2 -3 0 -5`
    b += rect(cx - 2.5, y + 5, 5, 5) + line(cx - 7, y + 5, cx + 7, y + 5) + rect(cx - 2, y, 4, 5)
  }
  p.add(b, 'ink', 0.6)
  let dc = ''
  let mid = ''
  for (let x = x0 + step / 2; x < x1; x += step) {
    dc += ell(x, y + 22, 7, 2.6) + ell(x, y + 22, 3, 1.2) + `M${r1(x - 14)} ${y + 22}l3 -3l3 3l-3 3ZM${r1(x + 11)} ${y + 22}l3 -3l3 3l-3 3Z`
    mid += `M${r1(x - 6)} ${y + 8}q6 -6 12 0q-6 5 -12 0`
  }
  p.add(dc, 'blue', 0.55).add(mid, 'jade', 0.55)
}

export function columns(p: SceneBuilder, x0: number, x1: number, n: number, top: number, bottom: number) {
  const step = (x1 - x0) / (n - 1)
  let c = ''
  let base = ''
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step
    c += line(x - 3, top, x - 3.6, bottom) + line(x + 3, top, x + 3.6, bottom)
    base += `M${r1(x - 7)} ${bottom + 4}h14l-2 -4h-10Z`
  }
  p.add(c, 'red', 0.9).add(base, 'ink', 0.7)
}

/** Ttisal doors: frame, dense bars and three rails. */
export function doors(p: SceneBuilder, x0: number, x1: number, top: number, bottom: number, panels: number) {
  const w = (x1 - x0) / panels
  let d = ''
  for (let k = 0; k < panels; k++) {
    const a = x0 + k * w + 1.5
    const b = a + w - 3
    d += rect(a, top, b - a, bottom - top)
    for (let x = a + 3; x < b - 1; x += 3) d += line(x, top + 2, x, bottom - 2)
    for (const f of [0.2, 0.5, 0.8]) d += line(a, top + (bottom - top) * f, b, top + (bottom - top) * f)
  }
  p.add(d, 'red', 0.45, 0.9)
}

export function lattice(p: SceneBuilder, x0: number, x1: number, top: number, bottom: number) {
  let d = rect(x0, top, x1 - x0, bottom - top)
  for (let x = x0 + 5; x < x1; x += 5) d += line(x, top, x, bottom)
  for (let y = top + 5; y < bottom; y += 5) d += line(x0, y, x1, y)
  p.add(d, 'red', 0.45, 0.85)
}

export function railing(p: SceneBuilder, x0: number, x1: number, y: number, h = 11) {
  let d = line(x0, y - h, x1, y - h) + line(x0, y - h + 3, x1, y - h + 3) + line(x0, y - h / 2, x1, y - h / 2)
  for (let x = x0; x <= x1 + 0.1; x += 10) d += line(x, y, x, y - h - 3) + circ(x, y - h - 4, 1.3)
  p.add(d, 'ink', 0.7)
}

/** Dressed stone blocks in staggered rows. */
export function masonry(p: SceneBuilder, x0: number, y0: number, x1: number, y1: number, rowH = 10, bw = 22, seed = 5) {
  const R = rng(seed)
  let d = rect(x0, y0, x1 - x0, y1 - y0)
  for (let y = y0 + rowH; y < y1; y += rowH) d += line(x0, y, x1, y)
  for (let y = y0, row = 0; y < y1 - 1; y += rowH, row++) {
    let x = x0 + (row % 2 ? bw / 2 : 0) + R() * 4
    while (x < x1 - 4) {
      if (x > x0 + 2) d += line(x, y, x, Math.min(y1, y + rowH))
      x += bw * (0.8 + R() * 0.45)
    }
  }
  p.add(d, 'ink', 0.55, 0.9)
}

/** Irregular natural stones, as in the lower terrace of Bulguksa. */
export function fieldStones(p: SceneBuilder, x0: number, y0: number, x1: number, y1: number, seed = 9) {
  const R = rng(seed)
  let d = ''
  for (let y = y0; y < y1 - 6; y += 13) {
    for (let x = x0; x < x1 - 8; ) {
      const w = 14 + R() * 18
      const h = 10 + R() * 4
      d += `M${r1(x + 2)} ${r1(y + R() * 2)}L${r1(x + w - 2)} ${r1(y + R() * 3)}L${r1(x + w)} ${r1(y + h - R() * 2)}L${r1(x + w * 0.5)} ${r1(y + h + 1)}L${r1(x)} ${r1(y + h - 2)}Z`
      x += w + 2
    }
  }
  p.add(d, 'ink', 0.6, 0.9)
}

export function stairs(p: SceneBuilder, x0: number, x1: number, yTop: number, yBot: number, n: number) {
  let d = line(x0, yTop, x0, yBot) + line(x1, yTop, x1, yBot)
  for (let i = 0; i <= n; i++) {
    const y = yTop + ((yBot - yTop) * i) / n
    d += line(x0, y, x1, y)
  }
  p.add(d, 'ink', 0.65)
}

/** Seated haetae guardian on a plinth. */
export function haetae(p: SceneBuilder, x: number, base: number, s: 1 | -1 = 1) {
  p.add(rect(x - 18, base - 16, 36, 16) + rect(x - 14, base - 12, 28, 8) + line(x - 22, base, x + 22, base), 'ink', 0.8)
  p.add(
    `M${x - 12 * s} ${base - 16}q-2 -16 4 -26q-6 -4 -4 -12q4 -10 14 -8q10 2 10 12q0 6 -5 8l3 26` +
      `M${x - 6 * s} ${base - 16}v-10M${x + 6 * s} ${base - 16}v-8q0 -6 6 -4`,
    'ink',
    0.95,
  )
  for (let i = 0; i < 4; i++) p.add(spiral(x - 4 * s + i * 3 * s, base - 50 + i * 5, 2.6, 1.3, s), 'ink', 0.55)
  p.add(circ(x + 6 * s, base - 54, 1.6) + `M${x + 8 * s} ${base - 46}h4`, 'ink', 0.7)
  p.add(spiral(x - 14 * s, base - 30, 4, 1.4, -s), 'ink', 0.6)
}
