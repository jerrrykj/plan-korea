import { describe, expect, it } from 'vitest'
import { boundsOf, makeProjector, ringsToPath, smoothPath, smoothSegments } from '../../src/core/mapProjection'

const square = [
  [
    [37, 127],
    [37, 128],
    [36, 128],
    [36, 127],
  ] as const,
]

describe('boundsOf', () => {
  it('finds the box around all rings', () => {
    expect(boundsOf([...square, [[33.5, 126.5]]])).toEqual({ south: 33.5, north: 37, west: 126.5, east: 128 })
  })
  it('refuses an empty list', () => {
    expect(() => boundsOf([])).toThrow()
  })
})

describe('makeProjector', () => {
  const b = boundsOf(square)
  const p = makeProjector(b, 100, 10)

  it('puts the north-west corner at the padding and the south-east corner at the far edge', () => {
    expect(p.project(37, 127)).toEqual({ x: 10, y: 10 })
    const se = p.project(36, 128)
    expect(se.x).toBeCloseTo(90)
    expect(se.y).toBeCloseTo(p.height - 10)
  })

  it('keeps the shape: a 1°×1° box near 36.5°N is taller than wide', () => {
    // 1° of longitude is cos(36.5°) ≈ 0.80 of 1° of latitude.
    expect((p.height - 20) / 80).toBeCloseTo(1 / Math.cos((36.5 * Math.PI) / 180), 5)
  })

  it('refuses bounds with no area', () => {
    expect(() => makeProjector({ south: 1, north: 1, west: 1, east: 2 }, 100)).toThrow()
  })
})

describe('ringsToPath', () => {
  it('draws each ring as a closed path and skips rings with fewer than 3 points', () => {
    const p = makeProjector(boundsOf(square), 100)
    const d = ringsToPath([...square, [[36.5, 127.5], [36.6, 127.6]]], p.project)
    expect(d.startsWith('M0 0L100 0L100 ')).toBe(true)
    expect(d.match(/Z/g)).toHaveLength(1)
  })
})

describe('smoothPath', () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ]
  it('passes through every point with one curve per gap', () => {
    const d = smoothPath(pts)
    expect(d.startsWith('M0 0C')).toBe(true)
    expect(d.match(/C/g)).toHaveLength(2)
    expect(d.endsWith(' 10 10')).toBe(true)
  })
  it('closes the loop back to the start', () => {
    const d = smoothPath(pts, true)
    expect(d.match(/C/g)).toHaveLength(3)
    expect(d.endsWith('0 0Z')).toBe(true)
  })
  it('returns nothing for fewer than two points', () => {
    expect(smoothPath([{ x: 1, y: 1 }])).toBe('')
  })
})

describe('smoothSegments', () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ]
  it('gives one leg per gap on an open route, each from one point to the next', () => {
    const legs = smoothSegments(pts)
    expect(legs).toHaveLength(2)
    expect(legs[0]).toMatch(/^M0 0C.* 10 0$/)
    expect(legs[1]).toMatch(/^M10 0C.* 10 10$/)
  })
  it('adds the leg back to the start on a loop', () => {
    const legs = smoothSegments(pts, true)
    expect(legs).toHaveLength(3)
    expect(legs[2]).toMatch(/^M10 10C.* 0 0$/)
  })
  it('joins into the same curve as smoothPath', () => {
    const joined = smoothSegments(pts, true)
      .map((leg, i) => (i === 0 ? leg : leg.slice(leg.indexOf('C'))))
      .join('')
    expect(smoothPath(pts, true)).toBe(joined + 'Z')
  })
  it('has no legs for fewer than two points', () => {
    expect(smoothSegments([{ x: 1, y: 1 }])).toEqual([])
  })
})
