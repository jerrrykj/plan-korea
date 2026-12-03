import { describe, expect, it } from 'vitest'
import { kMeans } from '../../src/core/kmeans'
import { placeAt } from './planFixtures'

describe('kMeans', () => {
  it('handles no points and k >= points', () => {
    expect(kMeans([], 3)).toEqual([])
    expect(kMeans([placeAt('A', 0), placeAt('B', 100)], 3)).toEqual([0, 1])
  })

  it('separates two far-apart groups', () => {
    const points = [placeAt('a1', 0), placeAt('b1', 8000), placeAt('a2', 200), placeAt('b2', 8200), placeAt('a3', 100)]
    const labels = kMeans(points, 2)
    expect(labels[0]).toBe(labels[2])
    expect(labels[0]).toBe(labels[4])
    expect(labels[1]).toBe(labels[3])
    expect(labels[0]).not.toBe(labels[1])
  })

  it('is deterministic', () => {
    const points = Array.from({ length: 9 }, (_, i) => placeAt(`P${i}`, i * 700, (i % 3) * 500))
    expect(kMeans(points, 3)).toEqual(kMeans(points, 3))
  })

  it('caps the number of stops per cluster', () => {
    const crowded = Array.from({ length: 8 }, (_, i) => placeAt(`c${i}`, i * 10))
    const labels = kMeans([...crowded, placeAt('lonely', 9000)], 2, 6)
    const sizes = [0, 1].map((c) => labels.filter((l) => l === c).length)
    expect(Math.max(...sizes)).toBeLessThanOrEqual(6)
  })

  it('raises the cap when the points cannot fit otherwise', () => {
    const labels = kMeans(Array.from({ length: 7 }, (_, i) => placeAt(`p${i}`, i * 100)), 1, 6)
    expect(labels.every((l) => l === 0)).toBe(true)
  })
})
