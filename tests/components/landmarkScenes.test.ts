import { describe, expect, it } from 'vitest'
import { isCut, SCENES } from '../../src/components/landmarks/scenes'
import { TABS } from '../../src/config/navigation'

describe('landmark scenes', () => {
  it('has a detailed scene for every main tab', () => {
    for (const tab of TABS) expect(SCENES[tab.id].items.length).toBeGreaterThan(40)
  })

  it('gives every scene soft colour glows inside the box', () => {
    for (const scene of Object.values(SCENES)) {
      expect(scene.glows.length).toBeGreaterThan(0)
      for (const g of scene.glows) {
        expect(g.cx).toBeGreaterThanOrEqual(0)
        expect(g.cx).toBeLessThanOrEqual(400)
      }
    }
  })

  it('draws only valid path data', () => {
    for (const scene of Object.values(SCENES)) {
      for (const item of scene.items) {
        const d = isCut(item) ? item.cut : item.d
        expect(d).not.toMatch(/NaN|Infinity|undefined/)
        expect(d.startsWith('M')).toBe(true)
      }
    }
  })

  it('cuts silhouettes so front objects hide the lines behind them', () => {
    for (const scene of Object.values(SCENES)) expect(scene.items.some(isCut)).toBe(true)
  })
})
