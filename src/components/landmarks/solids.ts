// Path builders for round, three-dimensional shapes seen slightly from above: ellipses, cylinders with
// window grids, rings and the radial struts under an observation deck. Pure strings, no React.
import { rng, r, type Fn } from './nature'

export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${r(cx - rx)} ${r(cy)}a${rx} ${ry} 0 1 0 ${r(2 * rx)} 0a${rx} ${ry} 0 1 0 ${r(-2 * rx)} 0`
}

/** The near (lower) half of an ellipse, left to right. */
export function frontArc(cx: number, cy: number, rx: number, ry: number): string {
  return `M${r(cx - rx)} ${r(cy)}A${rx} ${ry} 0 0 0 ${r(cx + rx)} ${r(cy)}`
}

/** Upright cylinder: sides, near bottom edge and a full top ellipse. */
export function cylinder(cx: number, top: number, bottom: number, rx: number, ry: number): string {
  return `M${r(cx - rx)} ${top}V${bottom}M${r(cx + rx)} ${top}V${bottom}` + frontArc(cx, bottom, rx, ry) + ellipse(cx, top, rx, ry)
}

/** Window grid on the near face of a cylinder: mullions that follow the curve and floor bands. */
export function cylinderGrid(cx: number, top: number, bottom: number, rx: number, ry: number, cols: number, rows: number): string {
  let d = ''
  for (let i = 1; i < cols; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / cols
    const x = cx + rx * Math.sin(a)
    const dy = ry * Math.cos(a)
    d += `M${r(x)} ${r(top + dy)}V${r(bottom + dy)}`
  }
  for (let j = 1; j < rows; j++) d += frontArc(cx, top + ((bottom - top) * j) / rows, rx, ry)
  return d
}

/** Struts under a deck: from the shaft out to the rim, on the near half. */
export function struts(cx: number, cy: number, rxIn: number, ryIn: number, rxOut: number, ryOut: number, count: number): string {
  let d = ''
  for (let i = 0; i <= count; i++) {
    const a = (Math.PI * i) / count
    d += `M${r(cx + rxIn * Math.cos(a))} ${r(cy + ryIn * Math.sin(a))}L${r(cx + rxOut * Math.cos(a))} ${r(cy + ryOut * Math.sin(a))}`
  }
  return d
}

/** A thin platform ring around a shaft, with railing posts on the near side. */
export function ring(cx: number, y: number, rx: number, ry: number, depth: number): string {
  let d = ellipse(cx, y, rx, ry) + frontArc(cx, y + depth, rx, ry) + `M${r(cx - rx)} ${y}v${depth}M${r(cx + rx)} ${y}v${depth}`
  for (let i = 1; i < 12; i++) {
    const a = (Math.PI * i) / 12
    const x = cx - rx * Math.cos(a)
    const yy = y + ry * Math.sin(a)
    d += `M${r(x)} ${r(yy)}v${depth}`
  }
  return d
}

/** Banded mast segment (antenna) between two heights. */
export function mast(cx: number, top: number, bottom: number, rx: number, band: number): string {
  let d = `M${r(cx - rx)} ${top}V${bottom}M${r(cx + rx)} ${top}V${bottom}`
  for (let y = bottom - band; y > top; y -= band) d += frontArc(cx, y, rx, rx * 0.25)
  return d
}

/** Scalloped tree canopies along a ground line, like bushy trees in a pen drawing. */
export function canopy(seed: number, x0: number, x1: number, ground: Fn, minR: number, maxR: number): string {
  const rand = rng(seed)
  let x = x0
  let d = `M${x0} ${r(ground(x0))}`
  while (x < x1) {
    const w = (minR + rand() * (maxR - minR)) * 2
    const nx = Math.min(x + w, x1 + w)
    const lift = rand() * maxR * 0.5
    d += `C${r(x + w * 0.05)} ${r(ground(x) - w * 0.7 - lift)} ${r(nx - w * 0.05)} ${r(ground(nx) - w * 0.7 - lift)} ${r(nx)} ${r(ground(nx))}`
    if (rand() > 0.55) d += `M${r(x + w * 0.5)} ${r(ground(x) - w * 0.2)}q${r(w * 0.1)} -${r(w * 0.12)} ${r(w * 0.2)} 0`
    d += `M${r(nx)} ${r(ground(nx))}`
    x = nx - w * 0.25
  }
  return d
}
