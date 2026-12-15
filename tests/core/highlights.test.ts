import { describe, expect, it } from 'vitest'
import { busyTips, highlightLabels, highlightRank, indexHighlights } from '../../src/core/highlights'

describe('indexHighlights', () => {
  it('maps every place id and keeps the first entry', () => {
    const a = { placeIds: ['A', 'B'], tag: 1 }
    const b = { placeIds: ['B', 'C'], tag: 2 }
    const index = indexHighlights([a, b])
    expect(index.get('A')).toBe(a)
    expect(index.get('B')).toBe(a)
    expect(index.get('C')).toBe(b)
  })
})

describe('highlightLabels and highlightRank', () => {
  it('names stars, Bib Gourmand, famous and unique', () => {
    expect(highlightLabels({ michelin: 3 })).toEqual(['michelin3'])
    expect(highlightLabels({ michelin: 'bib', famous: true })).toEqual(['bib', 'famous'])
    expect(highlightLabels({ famous: true, unique: true })).toEqual(['famous', 'unique'])
  })

  it('ranks three stars first and plain famous last', () => {
    const ranks = [{ famous: true }, { michelin: 'bib' as const }, { michelin: 1 as const }, { michelin: 3 as const }].map(highlightRank)
    expect(ranks).toEqual([5, 4, 3, 1])
  })
})

describe('busyTips', () => {
  it('gives nothing for an ordinary place', () => {
    expect(busyTips('restaurant')).toEqual([])
  })

  it('tells to book a starred restaurant', () => {
    expect(busyTips('restaurant', { michelin: 2 })).toEqual(['reserve', 'planB'])
  })

  it('suggests a remote queue and off-peak times for a busy restaurant', () => {
    expect(busyTips('restaurant', { michelin: 'bib' })).toContain('remoteQueue')
    expect(busyTips('cafe', undefined, true)).toContain('offPeakMeal')
  })

  it('has market and sight tips', () => {
    expect(busyTips('shopping', { market: true })[0]).toBe('marketEarly')
    expect(busyTips('sight', undefined, true)).toEqual(['sightEdges', 'planB'])
  })
})
